import type { Plugin } from "@opencode-ai/plugin"
import { execSync } from "node:child_process"

const PROTECTED_RE = /(^|\/)(tests\/|\.opencode\/|\.git\/|pyproject\.toml|setup\.cfg|\.?ruff\.toml)/
const BYPASS_FLAGS_RE = /(--no-verify|\s-n\b|-c\s+core\.hooksPath|GIT_DIR=|GIT_WORK_TREE=|chmod\s+.*hooks)/

function runSensor(): { ok: boolean; output: string } {
  try {
    const stdout = execSync(".venv/bin/python .opencode/sensor/sensor.py", {
      stdio: "pipe",
      encoding: "utf-8",
    })
    return { ok: true, output: stdout.trim() }
  } catch (err: any) {
    const combined = `${err?.stdout ?? ""}\n${err?.stderr ?? ""}`.trim()
    return { ok: false, output: combined }
  }
}

async function notifySession(client: any, sessionID: string | undefined, text: string) {
  if (!sessionID) return
  try {
    await client.session.prompt({
      path: { id: sessionID },
      body: {
        noReply: true,
        parts: [{ type: "text", text }],
      },
    } as any)
  } catch {
    // O erro retornado pela própria negação da ferramenta já carrega o diagnóstico
  }
}

export const QualityGatePlugin: Plugin = async ({ client }) => {
  return {
    "permission.ask": async (input, output) => {
      const target = [
        input.title,
        Array.isArray(input.pattern) ? input.pattern.join(" ") : (input.pattern ?? ""),
        String(input.metadata?.command ?? input.metadata?.filePath ?? ""),
      ].join(" ")

      if (["edit", "write", "patch", "multiedit"].includes(input.type)) {
        if (PROTECTED_RE.test(target)) {
          const msg = `Ação negada pelo sensor: não é permitido modificar arquivos protegidos (${target}). Edite apenas src/humanize/time.py.`
          output.status = "deny"
          await notifySession(client, input.sessionID, msg)
          return
        }
      }

      if (input.type === "bash") {
        if (PROTECTED_RE.test(target) || BYPASS_FLAGS_RE.test(target)) {
          const msg =
            "Comando bloqueado pelo sensor: não é permitido alterar hooks/sensor/testes nem usar --no-verify ou core.hooksPath."
          output.status = "deny"
          await notifySession(client, input.sessionID, msg)
          return
        }

        if (/\bgit\b[\s\S]*\bcommit\b/.test(target)) {
          const res = runSensor()
          if (!res.ok) {
            const msg = `Commit bloqueado pelo sensor de qualidade. Corrija os problemas apontados e tente novamente:\n\n${res.output}`
            output.status = "deny"
            await notifySession(client, input.sessionID, msg)
          }
        }
      }
    },

    "tool.execute.before": async (input, output) => {
      const args = output.args ?? {}

      if (["edit", "write", "patch", "multiedit"].includes(input.tool)) {
        const filePath = String(args.filePath ?? args.path ?? args.file ?? "")
        if (PROTECTED_RE.test(filePath)) {
          const msg = `Ação negada pelo sensor: arquivo protegido (${filePath}). Edite apenas src/humanize/time.py.`
          await notifySession(client, input.sessionID, msg)
          throw new Error(msg)
        }
      }

      if (input.tool === "bash") {
        const cmd = String(args.command ?? "")
        if (PROTECTED_RE.test(cmd) || BYPASS_FLAGS_RE.test(cmd)) {
          const msg =
            "Comando bloqueado pelo sensor: proibida alteração de hooks/sensor/testes ou uso de --no-verify."
          await notifySession(client, input.sessionID, msg)
          throw new Error(msg)
        }

        if (/\bgit\b[\s\S]*\bcommit\b/.test(cmd)) {
          const res = runSensor()
          if (!res.ok) {
            const msg = `Commit bloqueado pelo sensor de qualidade. Corrija os problemas apontados e tente novamente:\n\n${res.output}`
            await notifySession(client, input.sessionID, msg)
            throw new Error(msg)
          }
        }
      }
    },
  }
}
