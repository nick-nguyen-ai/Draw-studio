"""Use a real client process to exercise the local MCP protocol."""

import asyncio
import copy
import sys
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


async def test():
    params = StdioServerParameters(
        command=sys.executable,
        args=[str(Path(__file__).with_name("server.py").resolve())],
    )
    async with stdio_client(params) as (r, w), ClientSession(r, w) as client:
        await client.initialize()
        expected = {t.name for t in (await client.list_tools()).tools}
        seen = set()

        async def call(tool, **args):
            response = await client.call_tool(tool, args)
            assert not response.isError, response.content
            seen.add(tool)
            return response.structuredContent

        data = await call("search_components", query="vector database")
        first = data["result"][0]
        assert (await call("get_component", id=first["id"]))["title"] == "Vector index"
        assert len((await call("search_templates"))["result"]) == 12
        assert len((await call("get_design_rules"))["roles"]) == 16
        for term, title in [
            ("AWS S3", "S3"),
            ("S3 Bucket", "Bucket"),
            ("AWS Lambda", "Lambda"),
            ("Postgres", "PostgreSQL"),
            ("Bedrock AgentCore", "Bedrock AgentCore"),
            ("OpenAI", "OpenAI"),
            ("Anthropic", "Anthropic"),
            ("Redis", "Redis"),
        ]:
            match = (await call("search_components", query=term))["result"][0]
            assert match["title"] == title, match
            tech_id = match["id"]
            assert (await call("get_component", id=tech_id))["id"] == tech_id
        example = {
            "nodes": [
                {"id": "a", "label": "AWS Lambda", "x": 0, "y": 0},
                {
                    "id": "b",
                    "label": "Cache",
                    "preset": tech_id,
                    "display": "icon",
                    "x": 340,
                    "y": 0,
                },
            ],
            "edges": [{"source": "a", "target": "b"}],
        }
        for mode in ("standardised", "faithful"):
            native = (await call("build_diagram", graph=example, mode=mode))["board"]
            assert native["nodes"][0]["tech"] == "aws-service-awslambda"
            assert native["nodes"][1]["display"] == "icon"
            assert (await call("validate_diagram", board=native))["valid"]
            assert (await call("render_preview", board=native))["result"].count(
                "data:image/png;base64,"
            ) == 2
        graph = await call("get_schema")
        generated = await call("build_diagram", graph=graph)
        board = generated["board"]
        assert (await call("validate_diagram", board=board))["valid"]
        assert "<svg" in (await call("render_preview", board=board))["result"]
        changed = copy.deepcopy(board)
        changed["edges"][0].update(a=2, b=1)
        assert (await call("compare_diagrams", before=board, after=changed))["changed"][
            0
        ]["fields"] == ["a", "b"]
        assert (await call("import_text", text="flowchart LR\nA[Portal] --> B[LLM]"))[
            "report"
        ]["edges"] == 1
        assert (await client.call_tool("validate_diagram", {"board": {}})).isError
        assert (
            await client.call_tool(
                "sync_diagram", {"project": ".", "source": "missing.json"}
            )
        ).isError
        seen.add("sync_diagram")
        assert expected == seen
        print("MCP handshake, all", len(seen), "tools and invalid input passed")


if __name__ == "__main__":
    asyncio.run(asyncio.wait_for(test(), 30))
