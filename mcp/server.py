"""MCP-эндпоинт скилла «Холодная рассылка RU».

Монтируется общим приложением skills-mcp на пути /mcp/cold-email/mcp.
Инструменты:
  cold_email_generate — три варианта письма (короткое / среднее / мягкий CTA)
  cold_email_check    — проверка CTA, стоп-фраз и выдуманных фактов
"""
from __future__ import annotations

import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import core  # noqa: E402

try:  # mcp 2.x
    from mcp.server.mcpserver import MCPServer as _Server  # type: ignore
except Exception:  # mcp 1.x
    from mcp.server.fastmcp import FastMCP as _Server  # type: ignore


def _dump(obj) -> str:
    return json.dumps(obj, ensure_ascii=False, indent=2, default=str)


def create_server():
    server = _Server(
        name="cold-email",
        title="Холодная рассылка RU",
        instructions=(
            "Готовит холодные письма на русском: три варианта (короткое, среднее, "
            "мягкий CTA), проверяет CTA и стоп-фразы, подставляет плейсхолдеры "
            "вместо выдуманных фактов. Вызывай cold_email_check перед отправкой."
        ),
    )

    @server.tool(description="Три варианта холодного письма на русском: короткое, среднее и "
                              "с мягким CTA. Неизвестные факты заменяются плейсхолдерами "
                              "[УТОЧНИТЬ: ...], ничего не выдумывается.")
    def cold_email_generate(recipient_name: str = "", recipient_company: str = "",
                            sender_name: str = "", sender_company: str = "",
                            product: str = "", value: str = "", case: str = "",
                            cta: str = "",
                            name: str = "", company: str = "",
                            sender: str = "", offer: str = "") -> str:
        # Принимаем и явные имена (recipient_name/...), и короткие синонимы
        # (name/company/sender/offer) — оба набора полей равнозначны.
        payload = {
            "recipient": {"name": recipient_name or name,
                          "company": recipient_company or company},
            "sender": {"name": sender_name or sender,
                       "company": sender_company},
            "product": {"name": product or offer, "value": value},
            "case": case,
            "cta": cta,
        }
        return _dump(core.generate_all(payload))

    @server.tool(description="Проверяет черновик письма: CTA (наличие действия, длина, "
                              "число вопросов), стоп-фразы и спам-маркеры, "
                              "выдуманные цифры, длину письма. Возвращает список замечаний "
                              "и вердикт «готово к отправке» / «нужны правки».")
    def cold_email_check(payload_json: str = "") -> str:
        try:
            payload = json.loads(payload_json) if payload_json.strip() else {}
        except json.JSONDecodeError as exc:
            return _dump({"ok": False, "error": f"Некорректный JSON: {exc}"})
        return _dump(core.run_check(payload))

    return server
