from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.tools import tool
from langchain_tavily import TavilySearch
from services.embeddings import load_vectorstore
from services.rate_limiter import check_rate_limit
from config import settings
from datetime import datetime
from fastapi import HTTPException



def build_agent(user_id: str):
    llm = ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        google_api_key=settings.GEMINI_API_KEY,
        max_tokens=4096,
        temperature=0.3,
        convert_system_message_to_human=True,
    )

    # Load user's FAISS store
    vectorstore = load_vectorstore(user_id)

    @tool
    def search_documents(query: str) -> str:
        """Search uploaded documents for relevant information. Use this when the user asks about content in their uploaded PDFs or documents."""
        if vectorstore is None:
            return "No documents have been uploaded yet. Please upload a PDF first."
        try:
            retriever = vectorstore.as_retriever(search_kwargs={"k": 4})
            docs = retriever.invoke(query)
        except Exception as e:
            return f"Document search unavailable: {str(e)}. Please use direct_answer instead."
        if not docs:
            return "No relevant information found in the uploaded documents."
        results = []
        for doc in docs:
            source = doc.metadata.get("source", "unknown")
            page = doc.metadata.get("page", "?")
            results.append(f"[Source: {source}, Page {page}]\n{doc.page_content}")
        return "\n\n".join(results)

    @tool
    def search_web(query: str) -> str:
        """Search the web for current or external information. Use this when the uploaded documents don't contain the answer or when the user asks about recent events or external topics."""
        try:
            # Enforce monthly rate limit before calling Tavily
            check_rate_limit(user_id)

            tavily = TavilySearch(
                max_results=3,
                search_depth="basic",
                tavily_api_key=settings.TAVILY_API_KEY,
            )
            results = tavily.invoke({"query": query})
            if isinstance(results, str):
                return results
            if isinstance(results, list):
                return "\n\n".join(
                    [r.get("content", str(r)) for r in results]
                )
            return str(results)
        except HTTPException as e:
            # Propagate rate limit error as a readable tool result
            return f"⚠️ {e.detail}"
        except Exception as e:
            return f"Web search error: {str(e)}"

    @tool
    def summarize_text(text: str) -> str:
        """Summarize a long piece of text concisely. Use this when you need to condense information for the user."""
        response = llm.invoke(
            f"Please summarize the following text concisely:\n\n{text}"
        )
        result = response.content
        if isinstance(result, list):
            return " ".join([block.get("text", "") for block in result if isinstance(block, dict)])
        return str(result)

    @tool
    def direct_answer(query: str) -> str:
        """Answer general knowledge questions, coding questions, math problems, or explanations directly without searching"""
        prompt = f"""Answer this completely without truncating. 
If providing code, always give the FULL complete code, never use '...' or '// existing code' placeholders.
Never truncate or summarize code — always write it out fully.

Question: {query}"""
        response = llm.invoke(prompt)
        result = response.content
        if isinstance(result, list):
            return " ".join([block.get("text", "") for block in result if isinstance(block, dict)])
        return str(result)

    tools = [search_documents, search_web, summarize_text, direct_answer]

    # Bind tools to model for tool-calling agent
    llm_with_tools = llm.bind_tools(tools)

    return llm_with_tools, tools


async def run_agent_query(
    user_id: str, question: str, chat_history: list = None
) -> dict:
    """Run the agent and return structured response with tool trace."""
    from langchain_core.messages import (
        HumanMessage,
        AIMessage,
        SystemMessage,
        ToolMessage,
    )

    llm_with_tools, tools = build_agent(user_id)

    # Build tool map for execution
    tool_map = {t.name: t for t in tools}

    messages = [
        SystemMessage(
            content=f"""You are ResearchMind AI, a helpful research assistant. You have access to three tools:
- Use DocumentSearch when the user asks about their uploaded documents
- Use WebSearch for current events, news, or real-time information  
- Use DirectAnswer for coding questions, general knowledge, math, explanations, or anything that doesn't need searching
Always pick the most appropriate tool. Never say you cannot answer.

Today's date is {datetime.now().strftime('%B %d, %Y')}. Always provide current and accurate information. When referencing timeframes, use 'As of current date' or similar language instead of old years from your sources unless explicitly talking about history.
Always cite your sources clearly if you use DocumentSearch or WebSearch. ALWAYS format URLs as markdown links (e.g. [Source Name](https://example.com)) so they can be clicked.
Be accurate, helpful, and concise."""
        )
    ]

    # Add chat history
    if chat_history:
        for msg in chat_history:
            if msg["role"] == "user":
                messages.append(HumanMessage(content=msg["content"]))
            elif msg["role"] == "assistant":
                messages.append(AIMessage(content=msg["content"]))

    messages.append(HumanMessage(content=question))

    # Run agent loop (tool calling)
    thinking_trace = []
    max_iterations = 5
    tool_used = "None"
    sources = []

    for i in range(max_iterations):
        response = llm_with_tools.invoke(messages)
        messages.append(response)

        # Check if there are tool calls
        if not response.tool_calls:
            break

        # Execute tool calls
        for tc in response.tool_calls:
            tool_name = tc["name"]
            tool_args = tc["args"]
            tool_used = tool_name

            if tool_name in tool_map:
                result = tool_map[tool_name].invoke(tool_args)

                # Extract sources from document search
                if tool_name == "search_documents" and "[Source:" in str(result):
                    import re

                    source_matches = re.findall(
                        r"\[Source: (.+?), Page (\d+)\]", str(result)
                    )
                    for src, pg in source_matches:
                        sources.append({"source": src, "page": int(pg)})

                thinking_trace.append(
                    {
                        "tool": tool_name,
                        "input": str(tool_args),
                        "output": str(result)[:500],  # Truncate long outputs
                    }
                )

                if tool_name == "direct_answer":
                    return {
                        "answer": str(result),
                        "tool_used": tool_used,
                        "sources": sources,
                        "thinking_trace": thinking_trace,
                    }

                messages.append(
                    ToolMessage(content=str(result), tool_call_id=tc["id"])
                )

    # Extract final answer
    result = response.content
    if not result:
        answer = "I couldn't generate an answer. Please try rephrasing your question."
    elif isinstance(result, list):
        answer = " ".join([block.get("text", "") for block in result if isinstance(block, dict)])
    else:
        answer = str(result)

    return {
        "answer": answer,
        "tool_used": tool_used,
        "sources": sources,
        "thinking_trace": thinking_trace,
    }
