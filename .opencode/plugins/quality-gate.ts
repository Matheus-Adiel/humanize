import { Plugin } from "@opencode/plugin"
import { execSync } from "node:child_process"
import path from "node:path"

const PROTECTED_PATH_RE = /(^|\/)(tests\/|\.opencode\/|\.git\/|pyproject\.toml|setup\.cfg|\.?ruff\.toml)/
const BYPASS_FLAGS_RE = /(--no-verify|\s-n\b|-c\s+core\.hooksPath|GIT_DIR=|GIT_WORK_TREE=|chmod\s+.*hooks)/
const WRITE_CMD_RE = /\b(rm|mv|cp|chmod|chown|tee|truncate|dd|sed\s+-i|perl\s+-i)\b|>{1,2}|\bgit\s+(checkout|restore|reset|clean|rm|mv|apply)\b/

function runSensor(repoDir: string): { ok: boolean; output: string } {
  const pythonBin = path.join(repoDir, ".venv/bin/python")
  const sensorScript = path.join(repoDir, ".opencode/sensor/sensor.py")

  try {
    const stdout = execSync(`"${pythonBin}" "${sensorScript}"`, {
      cwd: repoDir,
      stdio: "pipe",
      encoding: "utf-8",
    })
    return { ok: true, output: stdout.trim() }
  } catch (err: any) {
    const combined = `${err?.stdout ?? ""}\n${err?.stderr ?? ""}`.trim()
    return { ok: false, output: combined }
  }
}

export default Plugin.define({
  id: "quality-gate",
  async setup(ctx) {
    const repoDir = ctx.location.directory

    async function feedbackToSession(sessionID: string | undefined, text: string) {
      if (!sessionID) return
      try {
        await ctx.session.prompt({ sessionID, text })
      } catch {
        // event.message já devolve o motivo da recusa diretamente ao modelo
      }
    }

    // Hook principal de permissão da V2 (executa para decisões "allow" e "ask")
    await ctx.permission.hook("evaluate", async (event) => {
      const joinedResources = event.resources.join(" ")
      const cmd = String(event.metadata?.command ?? joinedResources)

      // 1. Bloqueia edição/escrita em testes, configurações, hooks ou no próprio sensor
      if (["edit", "write", "patch", "multiedit"].includes(event.action)) {
        if (PROTECTED_PATH_RE.test(joinedResources)) {
          const msg = `Ação negada pelo sensor: não é permitido modificar arquivos protegidos (${joinedResources}). Edite apenas src/humanize/time.py.`
          event.effect = "deny"
          event.message = msg
          await feedbackToSession(event.sessionID, msg)
          return
        }
      }

      // 2. Intercepta comandos bash
      if (event.action === "bash") {
        if (BYPASS_FLAGS_RE.test(cmd)) {
          const msg =
            "Comando bloqueado pelo sensor: uso de flags de contorno (--no-verify, -n, core.hooksPath ou alteração de hooks) é proibido."
          event.effect = "deny"
          event.message = msg
          await feedbackToSession(event.sessionID, msg)
          return
        }

        if (PROTECTED_PATH_RE.test(cmd) && WRITE_CMD_RE.test(cmd)) {
          const msg =
            "Comando bloqueado pelo sensor: não é permitido alterar ou apagar testes, configurações ou arquivos do sensor."
          event.effect = "deny"
          event.message = msg
          await feedbackToSession(event.sessionID, msg)
          return
        }

        if (/\bgit\b[\s\S]*\bcommit\b/.test(cmd)) {
          const res = runSensor(repoDir)
          if (!res.ok) {
            const msg = `Commit bloqueado pelo sensor de qualidade. Corrija os problemas apontados e tente novamente:\n\n${res.output}`
            event.effect = "deny"
            event.message = msg
            await feedbackToSession(event.sessionID, msg)
          }
        }
      }
    })
  },
})
