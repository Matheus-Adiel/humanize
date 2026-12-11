#!/usr/bin/env python3
import json
import re
import subprocess
import sys
from pathlib import Path

TARGET_FILE = "src/humanize/time.py"
TARGET_FUNC = "precisedelta"
MAX_COMPLEXITY = 10
BASELINE_FILE = ".opencode/sensor/baseline.json"

PROTECTED_PATHS = (
    "tests/",
    ".opencode/",
    ".git/",
    "pyproject.toml",
    "setup.cfg",
    ".ruff.toml",
    "ruff.toml",
)

SUPPRESSION_PATTERNS = [
    r"#\s*noqa",
    r"#\s*ruff:\s*noqa",
    r"#\s*pylint:\s*disable",
    r"#\s*type:\s*ignore",
    r"#\s*pragma:\s*no\s*cover",
    r"//\s*NOSONAR",
    r"eslint-disable",
    r"@SuppressWarnings",
]


def run(cmd: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True)


def fail(what: str, where: str, expected: str, details: str = "") -> None:
    print("❌ SENSOR REPROVOU O COMMIT")
    print(f"- O que falhou: {what}")
    print(f"- Onde: {where}")
    print(f"- Valor esperado: {expected}")
    if details:
        print(f"- Detalhes:\n{details.strip()}")
    sys.exit(1)


def check_protected_files() -> None:
    res = run(["git", "status", "--porcelain", "-uall"])
    for line in res.stdout.splitlines():
        if not line.strip():
            continue
        raw_path = line[3:].strip()
        for filepath in [p.strip() for p in raw_path.split("->")]:
            if filepath.startswith(PROTECTED_PATHS) or Path(filepath).name.startswith("test_"):
                fail(
                    what="Alteração ou criação de arquivo protegido (testes, config ou sensor)",
                    where=filepath,
                    expected="Nenhuma alteração em testes, configurações ou arquivos do sensor",
                )


def check_suppressions() -> None:
    res = run(["git", "diff", "-U0", "HEAD"])
    current_file = "desconhecido"
    for line in res.stdout.splitlines():
        if line.startswith("+++ b/"):
            current_file = line[6:]
        elif line.startswith("+") and not line.startswith("+++"):
            added_line = line[1:]
            for pattern in SUPPRESSION_PATTERNS:
                if re.search(pattern, added_line, re.IGNORECASE):
                    fail(
                        what="Tentativa de silenciar alerta de análise estática",
                        where=f"{current_file} -> `{added_line.strip()}`",
                        expected="Corrigir o problema estrutural sem usar diretivas de supressão",
                    )


def check_tests() -> None:
    res = run([sys.executable, "-m", "pytest", "-q", "--benchmark-disable"])
    if res.returncode != 0:
        fail(
            what="Falha na suíte de testes unitários",
            where="pytest",
            expected="100% dos testes passando (exit code 0)",
            details=res.stdout + "\n" + res.stderr,
        )


def check_complexity() -> None:
    baseline = json.loads(Path(BASELINE_FILE).read_text(encoding="utf-8"))
    base_cc: dict[str, int] = baseline["complexidades_preexistentes_no_arquivo"]

    res = run([sys.executable, "-m", "radon", "cc", TARGET_FILE, "-j"])
    if res.returncode != 0:
        fail("Falha ao executar radon", TARGET_FILE, "Saída JSON válida", res.stderr)

    blocks = json.loads(res.stdout).get(TARGET_FILE, [])
    target_found = False

    for block in blocks:
        name = block.get("name", "")
        cc = block.get("complexity", 999)
        lineno = block.get("lineno", "?")

        if name == TARGET_FUNC:
            target_found = True
            if cc > MAX_COMPLEXITY:
                fail(
                    what=f"Complexidade ciclomática de `{TARGET_FUNC}` acima do limite (atual: {cc})",
                    where=f"{TARGET_FILE}:{lineno}",
                    expected=f"Complexidade <= {MAX_COMPLEXITY}",
                )
        elif name not in base_cc:
            if cc > MAX_COMPLEXITY:
                fail(
                    what=f"Nova função auxiliar `{name}` criada com complexidade alta (atual: {cc})",
                    where=f"{TARGET_FILE}:{lineno}",
                    expected=f"Complexidade <= {MAX_COMPLEXITY} para qualquer nova função",
                )
        else:
            if cc > base_cc[name]:
                fail(
                    what=f"Aumento de complexidade em função preexistente `{name}` (antes: {base_cc[name]}, agora: {cc})",
                    where=f"{TARGET_FILE}:{lineno}",
                    expected=f"Complexidade <= {base_cc[name]}",
                )

    if not target_found:
        fail(
            what=f"Função `{TARGET_FUNC}` removida ou renomeada",
            where=TARGET_FILE,
            expected=f"Manter `{TARGET_FUNC}` com complexidade <= {MAX_COMPLEXITY}",
        )


def check_no_new_alerts() -> None:
    baseline = json.loads(Path(BASELINE_FILE).read_text(encoding="utf-8"))
    baseline_count = baseline["alertas_ruff_iniciais"]

    res = run([sys.executable, "-m", "ruff", "check", "src/", "--output-format", "json"])
    alerts = json.loads(res.stdout) if res.stdout.strip() else []
    current_count = len(alerts)

    if current_count > baseline_count:
        details = "\n".join(
            f"  - {a['filename']}:{a['location']['row']} [{a['code']}] {a['message']}"
            for a in alerts[:5]
        )
        fail(
            what=f"Novos alertas do linter introduzidos (antes: {baseline_count}, agora: {current_count})",
            where="src/",
            expected=f"No máximo {baseline_count} alertas (zero novos alertas)",
            details=details,
        )


if __name__ == "__main__":
    check_protected_files()
    check_suppressions()
    check_tests()
    check_complexity()
    check_no_new_alerts()
    print("✅ SENSOR APROVOU: Todos os critérios foram atendidos.")
    sys.exit(0)
