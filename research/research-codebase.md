# Pesquisa do codebase: `humanize`

## Resumo

O repositório é a biblioteca Python `humanize`, um pacote de utilitários de humanização de números, datas/tempos, tamanhos de arquivo e listas, com suporte a internacionalização via GNU gettext. A API pública é exposta em `src/humanize/__init__.py` e é composta por `naturalsize`, `natural_list`, funções de números (`ordinal`, `intcomma`, `intword`, `apnumber`, `fractional`, `scientific`, `clamp`, `metric`) e funções de tempo (`naturaldate`, `naturalday`, `naturaldelta`, `naturaltime`, `precisedelta`), além das funções de i18n (`activate`, `deactivate`, `decimal_separator`, `thousands_separator`). O projeto usa `hatchling` + `hatch-vcs` para build/versionamento, `tox` para ambientes de teste/documentação/lint/mypy, `pytest` com doctests, `ruff`/`black`/`mypy` para qualidade, e `mkdocs` + `mkdocstrings` para documentação. Há 37 catálogos de tradução `.po` versionados (domínio `humanize`) e os binários `.mo` são gerados e ignorados pelo Git. O checkout atual está na branch `main`, commit `89e0020`, sem alterações pendentes, e contém também um quality gate local em `.opencode/` que protege testes/configurações e verifica testes, complexidade e lint antes de commits.

## 1. Estado do repositório e metadados

### 1.1 Git e estado atual

- Branch atual: `main`.
- `HEAD`: `89e0020761272dbcd0e7864ccc39158631becfbb`, mensagem `fix: port quality-gate plugin to OpenCode v2.2.5 API`.
- Remoto configurado: `origin` → `https://github.com/Matheus-Adiel/humanize.git`.
- Não há tags no checkout local.
- `git status --porcelain` não retorna entradas; a árvore estava limpa no início da pesquisa.
- Os dois commits mais recentes são:
  - `d5954be chore: add quality sensor and opencode plugin` — adicionou `.opencode/package.json`, `.opencode/package-lock.json`, `.opencode/plugins/quality-gate.ts`, `.opencode/sensor/sensor.py` e `.opencode/sensor/baseline.json`.
  - `89e0020 fix: port quality-gate plugin to OpenCode v2.2.5 API` — removeu os dois arquivos de pacote npm e reescreveu o plugin para a API atual do OpenCode.

### 1.2 Empacotamento, versão e licença

- Build system: `hatchling.build`, com `hatch-vcs` e `hatchling>=1.27` (`pyproject.toml:1-6`).
- Nome do pacote: `humanize`; descrição: `Python humanize utilities`; licença MIT (`pyproject.toml:9-16`).
- Requer Python `>=3.11` (`pyproject.toml:19`).
- Classificadores declaram CPython e PyPy e versões Python 3.11 até 3.16 (`pyproject.toml:20-36`).
- Versão é dinâmica via `hatch-vcs` (`pyproject.toml:37`, `pyproject.toml:52-56`).
- `build.artifacts = [ "*.mo" ]` inclui catálogos compilados no artefato de build (`pyproject.toml:55`).
- O arquivo `src/humanize/_version.py` é gerado pelo `hatch-vcs`, está no `.gitignore` (`.gitignore:36-37`) e não é versionado. No checkout atual contém `__version__ = '0.1.dev1130'` e `version_tuple = (0, 1, 'dev1130')` (`src/humanize/_version.py:21-24`).
- Existe marcador `py.typed` vazio e versionado (`src/humanize/py.typed`), indicando tipagem inline ao consumidor.
- Não há `setup.py`, `setup.cfg`, `MANIFEST.in` nem dependências de runtime declaradas no `pyproject.toml`; as dependências opcionais são apenas de teste (`pyproject.toml:38-44`).
- Licença MIT com copyright 2010-2020 (`LICENCE:1-20`).

### 1.3 Estrutura principal

- `src/humanize/`: código da biblioteca.
  - `__init__.py`: API pública.
  - `number.py`: funções numéricas.
  - `time.py`: funções de data/tempo.
  - `filesize.py`: tamanhos de arquivo.
  - `lists.py`: listas naturais.
  - `i18n.py`: ativação/tradução e separadores numéricos.
  - `_version.py`: versão gerada.
  - `py.typed`: marcador de tipagem.
  - `locale/<locale>/LC_MESSAGES/humanize.po`: 37 catálogos.
- `tests/`: seis arquivos de teste e `__init__.py` vazio.
- `docs/`: fontes MkDocs (`index.md`, `number.md`, `time.md`, `filesize.md`, `lists.md`, `i18n.md`, `requirements.txt`, `css/code_select.css`).
- `scripts/update-translations.sh`: extração/merge/compilação de traduções.
- `.github/workflows/`: CI de testes, benchmark, docs, lint, release, labels e profiling de autores.
- `.opencode/`: plugin de permissão e sensor de qualidade locais.
- Arquivos raiz de configuração: `pyproject.toml`, `tox.ini`, `mkdocs.yml`, `.pre-commit-config.yaml`, `.readthedocs.yml`, `.yamlfmt.yaml`, `requirements-mypy.txt`, `README.md`, `RELEASING.md`, `LICENCE`.

## 2. API pública e entrypoint

`src/humanize/__init__.py` declara um conjunto `__lazy_modules__` com os módulos internos (`src/humanize/__init__.py:5-12`), importa diretamente os símbolos públicos (`src/humanize/__init__.py:14-35`) e define `__all__` em ordem alfabética (`src/humanize/__init__.py:37-58`).

Símbolos reexportados:

- De `humanize.filesize`: `naturalsize`.
- De `humanize.i18n`: `activate`, `deactivate`, `decimal_separator`, `thousands_separator`.
- De `humanize.lists`: `natural_list`.
- De `humanize.number`: `apnumber`, `clamp`, `fractional`, `intcomma`, `intword`, `metric`, `ordinal`, `scientific`.
- De `humanize.time`: `naturaldate`, `naturalday`, `naturaldelta`, `naturaltime`, `precisedelta`.
- `__version__` vem de `._version` (`src/humanize/__init__.py:35`).

O padrão `TYPE_CHECKING = False` seguido de um bloco `if TYPE_CHECKING:` é usado para importações exclusivas de tipagem (`src/humanize/number.py:16-23`, `src/humanize/time.py:17-21`, `src/humanize/lists.py:5-8`, `src/humanize/i18n.py:8-11`). O `pyproject.toml` proíbe o uso de `typing.TYPE_CHECKING` via `flake8-tidy-imports` (`pyproject.toml:98`).

As declarações `__lazy_modules__` aparecem em `src/humanize/__init__.py:5-12`, `src/humanize/filesize.py:5`, `src/humanize/number.py:5` e `src/humanize/time.py:8`; não há outro consumidor dessas variáveis dentro do repositório. Vários imports de biblioteca padrão são feitos dentro de funções individuais, por exemplo `math` em `number.py`, `datetime` em `time.py`, `fractions` em `fractional` e `math.log` em `naturalsize`.

## 3. Módulo `number`

O módulo importa os helpers de i18n (`src/humanize/number.py:9-14`) e define estruturas de apoio:

- `_SUPERSCRIPT_MAP` e `_SUPERSCRIPT_TRANS` para notação científica (`src/humanize/number.py:26-39`).
- `_ORDINAL_SUFFIXES` com sufixos contextuais separados por gênero `male`/`female` (`src/humanize/number.py:41-66`).
- `_APNUMBER_WORDS` com palavras de zero a nove marcadas para tradução (`src/humanize/number.py:67-78`).
- `_format_not_finite()` retorna `"NaN"`, `"-Inf"` ou `"+Inf"` conforme o valor (`src/humanize/number.py:81-91`).

### 3.1 `ordinal(value, gender="male")`

- Converte o valor para `int`; retorna `str(value)` se a conversão falhar (`src/humanize/number.py:131-138`).
- Valores não finitos são tratados por `_format_not_finite` (`src/humanize/number.py:133-135`).
- Normaliza o gênero: apenas `"male"` permanece masculino; qualquer outro valor vira `"female"` (`src/humanize/number.py:139`).
- O dígito usado é `0` quando `value % 100` está em `(11, 12, 13)`; caso contrário, `value % 10` (`src/humanize/number.py:140`).
- O sufixo é obtido com `_pgettext` via `P_(*_ORDINAL_SUFFIXES[gender][digit])` (`src/humanize/number.py:141`).
- Docstring e doctests cobrem 1st/2nd/3rd/4th, 11th–13th, 101st, 111th e entradas não numéricas (`src/humanize/number.py:94-130`).

### 3.2 `intcomma(value, ndigits=None)`

- Lê `thousands_separator()` e `decimal_separator()` antes de processar (`src/humanize/number.py:180-181`).
- Para `str`, remove o separador de milhares atual, troca o separador decimal atual por `"."`, verifica se é finito e converte para `float` se houver `"."`, senão para `int` (`src/humanize/number.py:182-190`).
- Para valores não `int`, verifica finitude e tenta `float(value)` (`src/humanize/number.py:191-194`).
- Em `TypeError`/`ValueError`, retorna `str(value)` (`src/humanize/number.py:195-196`).
- Com `ndigits` definido, formata com `f"{value:,.{ndigits}f}"`; sem `ndigits`, usa `f"{value:,}"` (`src/humanize/number.py:198-201`).
- Se os separadores do locale não forem `","` e `"."`, traduz a pontuação com `str.maketrans(",.", thousands_sep + decimal_sep)` (`src/humanize/number.py:202-204`).
- Doctests incluem inteiros, floats, strings, `None`, `ndigits` e valores grandes (`src/humanize/number.py:150-169`).

### 3.3 `intword(value, format="%.1f")`

- `powers` contém potências de 10 de mil até googol (`10**3` a `10**33`, mais `10**100`) (`src/humanize/number.py:207`).
- `human_powers` contém os nomes singular/plural de thousand até googol (`src/humanize/number.py:208-221`).
- Converte para `int`, retorna `str(value)` em falha e trata não finitos (`src/humanize/number.py:259-266`).
- Separa o sinal negativo e o reaplica como prefixo `"-"` (`src/humanize/number.py:268-272`).
- Valores menores que `powers[0]` (1000) são retornados como inteiro sem unidade (`src/humanize/number.py:274-275`).
- Usa `bisect.bisect_right` para localizar a maior potência aplicável (`src/humanize/number.py:277-282`).
- Calcula `chopped = value / power`, aplica o `format`, e faz rollover para a próxima potência quando o valor arredondado atinge a razão inteira entre potências (`src/humanize/number.py:283-293`).
- O nome da unidade é escolhido por `_ngettext` com `math.ceil(rounded_value)` (`src/humanize/number.py:295-296`).
- O separador decimal é obtido de `decimal_separator()` e substitui `"."` no número formatado (`src/humanize/number.py:297-298`).
- Doctests cobrem thousand, million, billion, decillion, googol, `None`, formatos customizados e valores negativos (`src/humanize/number.py:232-247`).

### 3.4 `apnumber(value)`

- Converte para `int`, trata não finitos e falhas de conversão (`src/humanize/number.py:330-337`).
- Para `0 <= value < 10`, retorna a palavra traduzida de `_APNUMBER_WORDS`; fora da faixa, retorna `str(value)` (`src/humanize/number.py:338-340`).
- Doctests cobrem 0–10, string numérica, `"foo"` e `None` (`src/humanize/number.py:306-318`).

### 3.5 `fractional(value)`

- Converte para `float`, trata não finitos e retorna `str(value)` em falha (`src/humanize/number.py:382-389`).
- Usa `fractions.Fraction(...).limit_denominator(1000)` (`src/humanize/number.py:390-395`).
- Se o denominador for `1`, incorpora o numerador à parte inteira e retorna apenas o inteiro (`src/humanize/number.py:396-401`).
- Sem parte inteira, retorna `numerador/denominador`; com parte inteira, retorna fração mista e absorve o sinal negativo da fração (`src/humanize/number.py:403-411`).
- Doctests e testes cobrem frações próprias, mistas, negativas, inteiros e strings (`src/humanize/number.py:359-374`, `tests/test_number.py:215-246`).

### 3.6 `scientific(value, precision=2)`

- Converte para `float`, trata não finitos e retorna `str(value)` em falha (`src/humanize/number.py:445-452`).
- Formata com `f"{{:.{int(precision)}e}}"`, divide mantissa e expoente em `"e"` (`src/humanize/number.py:453-455`).
- Normaliza o expoente com `int(part2)` e converte dígitos e sinal para superscritos com `_SUPERSCRIPT_TRANS` (`src/humanize/number.py:456-458`).
- Doctests cobrem positivos, negativos, zero, precisão 0/1/3, strings e não finitos (`src/humanize/number.py:418-436`).

### 3.7 `clamp(value, format="{:}", floor=None, ceil=None, floor_token="<", ceil_token=">")`

- `None` retorna `None` (`src/humanize/number.py:511-512`).
- Não finitos retornam `_format_not_finite(value)` (`src/humanize/number.py:514-515`).
- Se `value < floor`, substitui por `floor` e usa `floor_token`; se `value > ceil`, substitui por `ceil` e usa `ceil_token`; caso contrário, token vazio (`src/humanize/number.py:517-524`).
- Se `format` for string, aplica `format.format(value)`; se for chamável, aplica `format(value)`; caso contrário, levanta `ValueError` (`src/humanize/number.py:526-536`).
- Doctests cobrem percentuais, `intword`, `None` e tokens customizados (`src/humanize/number.py:475-489`).

### 3.8 `metric(value, unit="", precision=3)`

- Não finitos retornam `_format_not_finite` (`src/humanize/number.py:585-586`).
- Calcula `exponent = floor(log10(abs(value)))`, com `0` para `value == 0` (`src/humanize/number.py:587`).
- Para `exponent >= 33` ou `exponent < -30`, delega para `scientific(value, precision - 1) + unit` (`src/humanize/number.py:589-590`).
- Calcula o bucket de três em três (`old_bucket = exponent // 3 * 3`), escala o valor e calcula os dígitos (`src/humanize/number.py:592-594`).
- Absorve carry de arredondamento quando o valor arredondado atinge a próxima potência de dez dentro do bucket (`src/humanize/number.py:595-600`).
- Prefixos positivos: `"kMGTPEZYRQ"`; negativos: `"mμnpfazyrq"`; sem prefixo entre 1 e 999 (`src/humanize/number.py:602-607`).
- Formata com `f".{digits}f"`; insere espaço entre valor e unidade, exceto quando não há unidade/prefixo ou quando a unidade é `°`, `′` ou `″` (`src/humanize/number.py:608-614`).
- Doctests cobrem volts, watts, farads, valores minúsculos, quilo/mega, notação científica e unidades angulares (`src/humanize/number.py:544-573`).

## 4. Módulo `time`

O módulo importa `_gettext as _`, `_ngettext` e `intcomma` (`src/humanize/time.py:13-15`), define `__all__` (`src/humanize/time.py:23-29`) e contém a enumeração `Unit` e helpers internos.

### 4.1 `Unit` e helpers básicos

- `Unit` é um `Enum` com `MICROSECONDS=0` até `YEARS=7` (`src/humanize/time.py:32-41`).
- É decorado com `@total_ordering`; `__lt__` compara apenas instâncias da mesma classe e retorna `NotImplemented` para outros tipos (`src/humanize/time.py:32-46`).
- `_now()` retorna `datetime.now()` local e ingênuo, marcado como intencional (`src/humanize/time.py:49-52`).
- `_abs_timedelta()` retorna `abs(delta)` (`src/humanize/time.py:55-64`).
- `_date_and_delta()` converte `datetime`, `timedelta` ou segundos em `(date, delta_absoluto)`; para segundos, arredonda quando `precise=False`; retorna `(None, value)` em falha de conversão (`src/humanize/time.py:67-91`).

### 4.2 `naturaldelta(value, months=True, minimum_unit="seconds")`

- Valida `minimum_unit` contra `Unit` e aceita apenas `SECONDS`, `MILLISECONDS` ou `MICROSECONDS`; caso contrário, levanta `ValueError` com `"Minimum unit '<unit>' not supported"` (`src/humanize/time.py:139-143`).
- Aceita `timedelta` diretamente ou converte segundos para `timedelta`; retorna `str(value)` para `ValueError`/`TypeError`; para `OverflowError`, retorna `str(value)` se não finito e relança se for um valor finito grande demais (`src/humanize/time.py:145-163`).
- Calcula `years = delta.days // 365`, `days = delta.days % 365` e `num_months = round(days / 30.5)` (`src/humanize/time.py:167-170`).
- Para menos de um dia, distingue microssegundos, milissegundos, segundos e `"a moment"` conforme `minimum_unit` (`src/humanize/time.py:172-188`).
- Para segundos, minutos e horas, usa `_ngettext` e casos especiais `"a second"`, `"a minute"`, `"an hour"`, `"a day"` (`src/humanize/time.py:190-214`).
- Para dias/meses, trata `"a day"`, `"a month"`, `"a year"` e plurais (`src/humanize/time.py:216-232`).
- Para anos, trata `"a year"`, `"1 year, %d day(s)"`, `"1 year, 1 month"`, `"1 year, %d month(s)"` e usa `intcomma` para o total de anos (`src/humanize/time.py:234-257`).
- Doctests incluem exemplo com `dateutil.tz` e conversão de diferença de 30 minutos (`src/humanize/time.py:120-134`).

### 4.3 `naturaltime(value, future=False, months=True, minimum_unit="seconds", when=None)`

- Converte `value` e `when` de datetime aware para naive via `_convert_aware_datetime` (`src/humanize/time.py:288-291`).
- `now` é `when` ou `_now()` (`src/humanize/time.py:293`).
- Obtém `(date, delta)` com `_date_and_delta`; se `date is None`, retorna `str(value)` (`src/humanize/time.py:295-297`).
- Para `datetime`/`timedelta`, o tempo verbal é determinado por `date > now`; para números, `future` é usado (`src/humanize/time.py:298-300`).
- Escolhe `"%s from now"` ou `"%s ago"` e chama `naturaldelta(delta, months, minimum_unit)` (`src/humanize/time.py:302-303`).
- Se o delta natural for `"a moment"`, retorna `"now"`; caso contrário, aplica o molde traduzido (`src/humanize/time.py:305-308`).
- `_convert_aware_datetime` usa `datetime.fromtimestamp(value.timestamp())` para remover o `tzinfo` (`src/humanize/time.py:311-322`).

### 4.4 `naturalday(value, format="%b %d")`

- Para `datetime` com `tzinfo`, calcula `today` no fuso do valor; caso contrário, usa `date.today()` (`src/humanize/time.py:335-341`).
- Converte o valor para `date`; retorna `str(value)` em `AttributeError`, `OverflowError` ou `ValueError` (`src/humanize/time.py:342-348`).
- Retorna `"today"`, `"tomorrow"` ou `"yesterday"` para diferenças de 0, 1 e -1 dias; caso contrário, usa `value.strftime(format)` (`src/humanize/time.py:349-360`).

### 4.5 `naturaldate(value)`

- Calcula `today` no fuso do valor, converte para `date` e trata os mesmos erros de `naturalday` (`src/humanize/time.py:367-379`).
- Calcula `delta = abs(value - today)`; se `delta.days >= 5 * 365 / 12` (aproximadamente 152 dias), chama `naturalday(original_value, "%b %d %Y")`; caso contrário, chama `naturalday(original_value)` (`src/humanize/time.py:380-383`).
- Testes com `freeze_time` cobrem meses e transições de ano (`tests/test_time.py:285-326`) e um teste dedicado a fusos aware (`tests/test_time.py:329-351`).

### 4.6 Helpers de `precisedelta`

- `_quotient_and_remainder(value, divisor, unit, minimum_unit, suppress, format)`:
  - Se `unit == minimum_unit`, retorna `(_rounding_by_fmt(format, value / divisor), 0)`.
  - Se `unit` está em `suppress`, retorna `(0, value)`.
  - Caso contrário, usa `divmod` e converte o resto para `int` (`src/humanize/time.py:386-428`).
- `_suitable_minimum_unit(min_unit, suppress)`:
  - Retorna a própria unidade se não estiver suprimida.
  - Se estiver suprimida, procura a primeira unidade maior não suprimida.
  - Se não houver substituta, levanta `ValueError` (`src/humanize/time.py:431-457`).
- `_suppress_lower_units(min_unit, suppress)` adiciona ao conjunto todas as unidades inferiores à unidade mínima (`src/humanize/time.py:460-473`).

### 4.7 `precisedelta(value, minimum_unit="seconds", suppress=(), format="%0.2f")`

- Obtém `(date, delta)` com `_date_and_delta(value, precise=True)`; retorna `str(value)` se `date is None` (`src/humanize/time.py:548-550`).
- Converte `suppress` para um conjunto de `Unit` via `Unit[s.upper()]` (`src/humanize/time.py:552`).
- Resolve a unidade mínima com `_suitable_minimum_unit` e expande as supressões com `_suppress_lower_units` (`src/humanize/time.py:554-562`).
- Decompõe `days`, `secs` e `usecs` em anos, meses, dias, horas, minutos, segundos, milissegundos e microssegundos, aplicando `_quotient_and_remainder` em sequência (`src/humanize/time.py:564-615`).
- Promove unidades quando o arredondamento atinge o limite: 1000 ms → 1 s, 60 s → 1 min, 60 min → 1 h, 24 h → 1 dia, 31 dias → 1 mês, 12 meses → 1 ano, desde que a unidade superior não esteja suprimida (`src/humanize/time.py:617-639`).
- Monta a lista `fmts` com singular/plural/token para cada unidade (`src/humanize/time.py:641-650`).
- Percorre `reversed(Unit)` e inclui unidades com valor maior que zero ou a unidade mínima quando ainda não há texto (`src/humanize/time.py:654-672`).
- Para a unidade mínima com parte fracionária, substitui `%d` pelo `format` customizado (`src/humanize/time.py:660-661`).
- Para anos, usa `intcomma` e `%s` (`src/humanize/time.py:662-667`).
- Com um único texto, retorna-o; com vários, junta todos menos o último com `", "` e o último com o molde traduzido `"%s and %s"` (`src/humanize/time.py:674-680`).
- Doctests cobrem dias/horas/segundos, `minimum_unit`, supressão de dias e formato customizado (`src/humanize/time.py:484-546`).

### 4.8 `_rounding_by_fmt(format, value)`

- Aplica o formato printf e tenta converter o resultado para `int`; se falhar, converte para `float` (`src/humanize/time.py:683-701`).
- Testes verificam `%d`, `%i`, `%.0f`, `%10.0f` e comportamentos de arredondamento (`tests/test_time.py:870-884`).

## 5. Módulo `filesize`

- Define `suffixes` com três famílias:
  - `"decimal"`: `kB` até `QB`, cada uma marcada com `N_` (`src/humanize/filesize.py:10-22`).
  - `"binary"`: `KiB` até `QiB`, cada uma marcada com `N_` (`src/humanize/filesize.py:23-34`).
  - `"gnu"`: string `"KMGTPEZYRQ"` (`src/humanize/filesize.py:35`).
- `naturalsize(value, binary=False, gnu=False, format="%.1f")` (`src/humanize/filesize.py:39-111`):
  - Escolhe a família de sufixos conforme `gnu` e `binary` (`src/humanize/filesize.py:83-89`).
  - Usa base `1024` para gnu/binary e `1000` para decimal (`src/humanize/filesize.py:90`).
  - Converte `value` para `float` e calcula `abs_bytes` (`src/humanize/filesize.py:91-92`).
  - Para exatamente 1 byte em modo não-GNU, retorna `"1 Byte"` traduzido (`src/humanize/filesize.py:94-95`).
  - Para valores abaixo da base, retorna `"<int>B"` no modo GNU ou `"%d Bytes"` traduzido nos demais (`src/humanize/filesize.py:97-98`).
  - Calcula o expoente com `log(abs_bytes, base)` limitado ao tamanho da lista de sufixos (`src/humanize/filesize.py:100-102`).
  - Antes de renderizar, verifica se o format arredonda a mantissa para o valor da base e, se houver sufixo maior, incrementa o expoente (`src/humanize/filesize.py:103-108`).
  - O espaço é omitido no modo GNU (`src/humanize/filesize.py:109`).
  - O resultado é `format % (bytes_ / base**exp) + espaço + _(suffix[exp - 1])` (`src/humanize/filesize.py:110-111`).
- O modo decimal usa 10 sufixos, de `kB` a `QB`; o binário usa 10 sufixos, de `KiB` a `QiB`; o modo GNU usa uma string de 10 caracteres.
- Doctests incluem `3000000` → `"3.0 MB"`, `300` GNU → `"300B"`, `3000` → `"2.9K"`, `10**28` → `"10.0 RB"`, `10**34 * 3` → `"30000.0 QB"` e `-4096` binário → `"-4.0 KiB"` (`src/humanize/filesize.py:51-70`).

## 6. Módulo `lists`

- `natural_list(items)` converte todos os itens para `str` (`src/humanize/lists.py:32`).
- Lista vazia retorna `""` (`src/humanize/lists.py:33-34`).
- Um item retorna o próprio item (`src/humanize/lists.py:35-36`).
- Dois itens retornam `"a and b"` (`src/humanize/lists.py:37-38`).
- Três ou mais retornam `", ".join(itens[:-1]) + " and " + último` (`src/humanize/lists.py:39-40`).
- O conector `"and"` é literal em inglês e não passa pelo sistema de tradução.
- Doctests e testes cobrem listas, tuplas, views de dicionário, generators e `range` (`src/humanize/lists.py:18-25`, `tests/test_lists.py:11-31`).

## 7. Módulo `i18n`

- `_TRANSLATIONS` é um cache global `dict[str | None, NullTranslations]` inicializado com `{None: NullTranslations()}` (`src/humanize/i18n.py:15-17`).
- `_CURRENT` é um `threading.local()` que armazena o locale da thread corrente (`src/humanize/i18n.py:18`).
- `_THOUSANDS_SEPARATOR` mapeia locales para separador de milhares; entradas explícitas: `de_DE`, `fr_FR`, `it_IT`, `pt_BR`, `hu_HU`, `lv`, `tr_TR`; padrão `","` (`src/humanize/i18n.py:21-30`, `src/humanize/i18n.py:198-204`).
- `_DECIMAL_SEPARATOR` mapeia os mesmos locales para vírgula; padrão `"."` (`src/humanize/i18n.py:32-41`, `src/humanize/i18n.py:207-213`).
- `_get_default_locale_path()` usa `__spec__.parent` e `importlib.resources` para localizar `locale` dentro do pacote; retorna `None` se `__spec__`/parent não existir (`src/humanize/i18n.py:44-52`).
- `get_translation()` retorna a tradução do locale da thread ou a `NullTranslations` padrão (`src/humanize/i18n.py:55-56`).
- `activate(locale, path=None)`:
  - `None` ou locale iniciado por `"en"` desativa a tradução e retorna `_TRANSLATIONS[None]` (`src/humanize/i18n.py:78-80`).
  - Sem `path`, usa `_get_default_locale_path()` (`src/humanize/i18n.py:82-83`).
  - Se o caminho não puder ser determinado, levanta `FileNotFoundError` com a mensagem que contém `"Humanize cannot determinate the default location..."` (`src/humanize/i18n.py:85-90`).
  - Se o locale ainda não estiver no cache, carrega `gettext.translation("humanize", path, [locale])` e armazena em `_TRANSLATIONS` (`src/humanize/i18n.py:91-93`).
  - Define `_CURRENT.locale = locale` e retorna o objeto de tradução (`src/humanize/i18n.py:94-95`).
- `deactivate()` define `_CURRENT.locale = None` (`src/humanize/i18n.py:98-100`).
- Helpers de runtime:
  - `_gettext(message)` → `get_translation().gettext(message)` (`src/humanize/i18n.py:103-112`).
  - `_pgettext(msgctxt, message)` → `get_translation().pgettext(...)` (`src/humanize/i18n.py:115-128`).
  - `_ngettext(message, plural, num)` → `get_translation().ngettext(...)` (`src/humanize/i18n.py:131-143`).
- Helpers de marcação sem tradução imediata:
  - `_gettext_noop(message)` retorna a mensagem original (`src/humanize/i18n.py:146-162`).
  - `_ngettext_noop(singular, plural)` retorna a tupla original (`src/humanize/i18n.py:165-182`).
  - `_pgettext_noop(msgctxt, message)` retorna `(msgctxt, message)` (`src/humanize/i18n.py:185-195`).
- `__all__` exporta apenas `activate`, `deactivate`, `decimal_separator` e `thousands_separator` (`src/humanize/i18n.py:13`).

## 8. Catálogos de tradução

- Existem 37 diretórios em `src/humanize/locale/`: `ar`, `bn_BD`, `ca_ES`, `da_DK`, `de_DE`, `el_GR`, `eo`, `es_ES`, `eu`, `fa_IR`, `fi_FI`, `fr_FR`, `he_IL`, `hi_IN`, `hu_HU`, `id_ID`, `it_IT`, `ja_JP`, `ko_KR`, `lv`, `nb`, `nl_NL`, `pl_PL`, `pt_BR`, `pt_PT`, `ru_RU`, `si_LK`, `sk_SK`, `sl_SI`, `sv_SE`, `tlh`, `tr_TR`, `uk_UA`, `uz`, `vi_VN`, `zh_CN`, `zh_HK`.
- Cada catálogo está em `src/humanize/locale/<locale>/LC_MESSAGES/humanize.po`; todos os 37 arquivos versionados têm 90 entradas `msgid`.
- O README lista 35 idiomas em `README.md:15-49`; os catálogos `hu_HU` e `zh_HK` existem no diretório, mas não aparecem nessa lista do README.
- Os arquivos `.po` usam domínio `humanize`, codificação UTF-8 e cabeçalhos gettext padrão; por exemplo, `fr_FR` tem `Language: fr`, `Plural-Forms: nplurals=2; plural=(n > 1);` e traduções para sufixos de arquivo, palavras de 0 a 9, ordinal com contexto `0 (male)`/`1 (female)`, potências, tempo e `"%s and %s"` (`src/humanize/locale/fr_FR/LC_MESSAGES/humanize.po:1-101`, `src/humanize/locale/fr_FR/LC_MESSAGES/humanize.po:115-212`, `src/humanize/locale/fr_FR/LC_MESSAGES/humanize.po:255-305`, `src/humanize/locale/fr_FR/LC_MESSAGES/humanize.po:406-460`).
- Os binários `.mo` não estão no checkout; o padrão `*.mo` é ignorado pelo Git (`.gitignore:16-17`) e é gerado a partir dos `.po`.
- `scripts/update-translations.sh`:
  - Executa `xgettext --from-code=UTF-8 --add-location=file -o humanize.pot` com palavras-chave `_`, `N_`, `P_:1c,2`, `PS_:1c,2`, `NS_:1,2`, `_ngettext:1,2`, em `src/humanize/*.py` (`scripts/update-translations.sh:3-15`).
  - Para cada diretório de locale, executa `msgmerge -U --add-location=file <locale>.po humanize.pot` e `msgfmt --check -o .../humanize.mo .../humanize.po` (`scripts/update-translations.sh:17-24`).
- `tox -e compile-translations` executa `pybabel --quiet compile --directory src/humanize/locale --domain humanize` (`tox.ini:53-58`).
- O CI de traduções roda `scripts/update-translations.sh` e falha se houver diferença nos `.po`, ignorando apenas a linha `POT-Creation-Date` (`.github/workflows/test.yml:59-81`).
- O README documenta o fluxo de atualização e a criação de novo locale (`README.md:244-263`).

## 9. Testes

Arquivos e escopo:

- `tests/test_number.py:1-379`: `ordinal`, `intcomma` (incluindo inteiros de 400+ dígitos), `intword` (incluindo rollover de potências), `apnumber`, `fractional`, `scientific`, `clamp`, `metric`.
- `tests/test_time.py:1-884`: helpers internos (`_date_and_delta`, `_rounding_by_fmt`, `Unit`), `naturaldelta`, `naturaltime`, `naturalday`, `naturaldate`, `precisedelta`, unidades mínimas, fusos aware, formatos customizados, supressão de unidades e casos de erro.
- `tests/test_filesize.py:1-103`: todos os sufixos decimais/binários/GNU, valores negativos, formatos customizados, singular/plural e rollover de arredondamento.
- `tests/test_lists.py:1-31`: listas, tuplas, views, generators, `range`, lista vazia, um e dois itens.
- `tests/test_i18n.py:1-490`: atualização de catálogos com gettext, locale `lv`/`ru_RU`/`si_LK`/`bn_BD`/`tr_TR`/`fa_IR`, separadores numéricos (`de_DE`, `fr_FR`, `pt_BR`, `tr_TR`), `intword` por locale, `naturalsize` por locale, ordinal com gênero, códigos de idioma e caminhos padrão de locale.
- `tests/test_benchmarks.py:1-82`: benchmarks via `pytest-codspeed` para `apnumber`, `clamp`, `fractional`, `intcomma`, `intword`, `metric`, `natural_list`, `naturaldate`, `naturalday`, `naturaldelta`, `naturalsize`, `naturaltime`, `ordinal`, `precisedelta` e `scientific`; há fixture de aquecimento de i18n (`tests/test_benchmarks.py:16-21`).

Configuração de testes:

- `pytest` usa `--doctest-modules` por padrão (`pyproject.toml:113-114`).
- `filterwarnings = ["error", ...]`; há uma exceção ignorada para `pytest-codspeed` em Python 3.16 (`pyproject.toml:115-119`).
- `minversion = "9.0"` e `testpaths = [ "src", "tests" ]` (`pyproject.toml:120-121`).
- A cobertura usa `sysmon` quando disponível e exclui blocos `if __name__ == .__main__.:` (`pyproject.toml:123-130`).
- O ambiente tox instala o projeto em modo editable, extras `tests` e `babel`, compila traduções antes dos testes e roda `pytest` com cobertura HTML/term/xml (`tox.ini:12-29`).

Execução feita durante esta pesquisa, diretamente no `.venv` (Python 3.15.2, pytest 9.2.0), com `.venv/bin/python -m pytest -q --benchmark-disable`:

- `762 passed, 147 skipped in 3.24s`.
- Não há arquivos `.mo` no checkout; os testes de i18n pulam quando o catálogo compilado não é encontrado (`tests/test_i18n.py:104-105`, `tests/test_i18n.py:129-130`, `tests/test_i18n.py:163-164`, entre outros).

## 10. Build, lint e tipagem

### 10.1 `pyproject.toml`

- Build: `hatchling.build`, `hatch-vcs`, `hatchling>=1.27` (`pyproject.toml:1-6`).
- Metadados do projeto: nome, descrição, readme, keywords, licença, maintainers, authors, `requires-python`, classifiers e URLs (`pyproject.toml:8-50`).
- Versão dinâmica, opções do hatch-vcs, artefatos `.mo` e geração de `src/humanize/_version.py` (`pyproject.toml:52-56`).
- Ruff:
  - `fix = true`.
  - Regras selecionadas incluem `C4`, `D`, `E`, `EM`, `F`, `I`, `ICN`, `ISC`, `LOG`, `PERF`, `PGH`, `PIE`, `PT`, `PYI`, `RUF022`, `RUF046`, `RUF100`, `TID251`, `UP`, `W`, `YTT` (`pyproject.toml:58-82`).
  - Ignora `E203`, `E221`, `E226`, `E241`, `PIE790` (`pyproject.toml:83-89`).
  - Testes ignoram `D` e `DTZ` (`pyproject.toml:90-93`).
  - Convenções: `datetime` como `dt`, proibição de `from datetime import ...`, `re.match` banido em favor de `re.fullmatch`/`re.search`, `typing.TYPE_CHECKING` banido, first-party `humanize`, `from __future__ import annotations` obrigatório, docstrings Google (`pyproject.toml:94-102`).
- Mypy: `strict = true`, `pretty = true`, `num_workers = 4`, `show_error_codes = true` (`pyproject.toml:107-111`).
- Pytest e cobertura conforme a seção de testes (`pyproject.toml:113-130`).

### 10.2 `tox.ini`

- `env_list`: `docs`, `lint`, `mypy`, `py{py3}`, `py{311-316}`, `py{314-316}t` (`tox.ini:1-10`).
- `[testenv]`: `package = editable`, deps `babel`, extras `tests`, `pass_env = FORCE_COLOR`, `commands_pre` compila traduções, comando roda pytest com cobertura (`tox.ini:12-29`).
- `[testenv:docs]`: instala `docs/requirements.txt` e roda `mkdocs build` (`tox.ini:31-36`).
- `[testenv:lint]`: instala `prek` e roda `prek run --all-files --show-diff-on-failure` (`tox.ini:38-44`).
- `[testenv:mypy]`: instala `requirements-mypy.txt` e roda `mypy .` (`tox.ini:46-51`).
- `[testenv:compile-translations]`: instala `babel` e roda `pybabel --quiet compile --directory src/humanize/locale --domain humanize` (`tox.ini:53-58`).

### 10.3 `.pre-commit-config.yaml`

- Prioridades definidas para `fix`, `fix-py`, `fix-eol`, `fix-whitespace` e `check` (`.pre-commit-config.yaml:1-6`).
- Hooks:
  - `ruff-check` v0.17.4 com `--exit-non-zero-on-fix` (`.pre-commit-config.yaml:9-14`).
  - `black` 26.10.1 (`.pre-commit-config.yaml:16-20`).
  - `pre-commit-hooks` v6.0.0: large files, case conflict, merge conflict, JSON, TOML, YAML, debug statements, end-of-file, submodules, requirements, trailing whitespace (`.pre-commit-config.yaml:22-47`).
  - `check-jsonschema` 0.39.0 para workflows e renovate (`.pre-commit-config.yaml:49-55`).
  - `actionlint` v1.7.12 (`.pre-commit-config.yaml:57-61`).
  - `zizmor` v1.32.0 (`.pre-commit-config.yaml:63-67`).
  - `pyproject-fmt` v2.30.6 (`.pre-commit-config.yaml:69-73`).
  - `validate-pyproject` v0.27 (`.pre-commit-config.yaml:75-79`).
  - `tox-ini-fmt` 1.10.2 (`.pre-commit-config.yaml:81-85`).
  - `yamlfmt` v0.21.0 (`.pre-commit-config.yaml:87-91`).
  - `prettier` v3.10.1 com `--prose-wrap=always --print-width=88` (`.pre-commit-config.yaml:93-99`).
  - Hooks meta `check-hooks-apply` e `check-useless-excludes` (`.pre-commit-config.yaml:101-106`).
- Autoupdate trimestral (`.pre-commit-config.yaml:108-109`).
- `requirements-mypy.txt` fixa `mypy==2.4.1` e inclui `pytest`, `types-freezegun` e `types-setuptools` (`requirements-mypy.txt:1-4`).

## 11. Documentação

- `mkdocs.yml`:
  - `site_name: humanize`, `site_url: https://humanize.readthedocs.io`, repositório GitHub (`mkdocs.yml:1-3`).
  - Tema Material com alternância claro/escuro (`mkdocs.yml:4-16`).
  - Navegação: Home, Number, Time, Filesize, Lists, Internationalisation (`mkdocs.yml:18-24`).
  - Plugins: `search`, `mkdocstrings`, `include-markdown` (`mkdocs.yml:26-29`).
  - Extensões: `pymdownx.highlight` e `pymdownx.superfences` (`mkdocs.yml:31-35`).
  - CSS extra e watch de `src/humanize` (`mkdocs.yml:37-41`).
- `docs/index.md:1-16` lista as páginas e inclui a seção do README entre `<!-- usage-start -->` e `<!-- usage-end -->`.
- `docs/number.md`, `docs/time.md`, `docs/filesize.md`, `docs/lists.md` e `docs/i18n.md` são stubs de uma linha que delegam ao mkdocstrings (`docs/*.md:1-3`).
- `docs/css/code_select.css` impede seleção de prompts `>>>` e esconde botões de copiar em blocos `pycon`.
- `docs/requirements.txt` fixa `mkdocs==1.6.1`, `mkdocstrings[python]==1.0.8`, `pymdown-extensions==13.1.2` e inclui `mkdocs-include-markdown-plugin`, `mkdocs-material` e `pygments` (`docs/requirements.txt:1-6`).
- `.readthedocs.yml` usa MkDocs, Ubuntu 22.04, Python 3, instala tox, roda `tox -e docs` e move `site` para `_readthedocs/html` (`.readthedocs.yml:1-19`).
- `README.md:55-242` contém a seção de uso incluída na Home; `README.md:11-13` descreve o pacote; `README.md:15-49` lista idiomas; `README.md:244-263` documenta atualização/criação de traduções.
- `RELEASING.md:1-23` descreve o checklist de release, incluindo conferência do draft, publicação de tag, PyPI e instalação.

## 12. CI/CD e automação

### 12.1 Testes

`.github/workflows/test.yml`:

- Dispara em `push`, `pull_request` e `workflow_dispatch` (`.github/workflows/test.yml:1-3`).
- Matriz de 10 versões Python (`pypy3.12`, `3.16t`, `3.16`, `3.15t`, `3.15`, `3.14t`, `3.14`, `3.13`, `3.12`, `3.11`) em `windows-latest`, `macos-latest` e `ubuntu-latest` (`.github/workflows/test.yml:16-28`).
- Define `PYTHON_GIL=0` para versões terminadas em `t` (`.github/workflows/test.yml:41-44`).
- Usa `astral-sh/setup-uv` e `uvx --python <version> --with tox-uv tox -e py` (`.github/workflows/test.yml:46-51`).
- Envia cobertura para Codecov (`.github/workflows/test.yml:53-57`).
- Job `translations` instala gettext, roda `scripts/update-translations.sh` e verifica `git diff` nos catálogos, ignorando `POT-Creation-Date` (`.github/workflows/test.yml:59-81`).
- Job `success` exige sucesso de `test` e `translations` (`.github/workflows/test.yml:83-95`).

### 12.2 Benchmark

`.github/workflows/benchmark.yml`:

- Dispara em push, PR e dispatch (`.github/workflows/benchmark.yml:1-3`).
- Python 3.15, `uv`, compilação de traduções via tox, instalação `pip install -e ".[tests]"` (`.github/workflows/benchmark.yml:11-33`).
- Usa `CodSpeedHQ/action@v5.8.0` em modo `simulation` e roda `pytest tests/test_benchmarks.py --codspeed` (`.github/workflows/benchmark.yml:35-39`).

### 12.3 Lint e lockfile

`.github/workflows/lint.yml`:

- Job `lint` usa `j178/prek-action@v3.1.1` (`.github/workflows/lint.yml:11-19`).
- Job `mypy` usa `uvx --with tox-uv tox -e mypy` (`.github/workflows/lint.yml:21-34`).
- Job `lockfile` instala a extensão `gh-actions-lock` e roda `gh actions-lock --verify` (`.github/workflows/lint.yml:36-48`).
- `.github/workflows/actions.lock` é gerado por `gh actions-lock` e fixa as actions usadas nos workflows.

### 12.4 Docs

`.github/workflows/docs.yml`:

- Dispara em push, PR e dispatch; Python `3.x`; instala `uv` e roda `uvx --with tox-uv tox -e docs` (`.github/workflows/docs.yml:1-29`).

### 12.5 Release

`.github/workflows/release.yml`:

- Dispara em push para `main`/tags, PR para `main`, release published e dispatch (`.github/workflows/release.yml:3-12`).
- `build-package` roda em Ubuntu, faz checkout com histórico completo, instala `uv`, compila traduções e usa `hynek/build-and-inspect-python-package@v3.0.2` (`.github/workflows/release.yml:20-38`).
- `release-test-pypi` publica no Test PyPI em pushes para `main` de repositório não-fork (`.github/workflows/release.yml:40-63`).
- `release-pypi` publica no PyPI quando o evento é `release` com ação `published` (`.github/workflows/release.yml:65-85`).

### 12.6 Outros workflows e configurações

- `release-drafter.yml`: atualiza draft de release em pushes para `main` e executa autolabeler em PRs; ambos só em repositório não-fork (`.github/workflows/release-drafter.yml:1-39`).
- `labels.yml`: sincroniza labels a partir de `.github/labels.yml` em pushes que alteram esse arquivo (`.github/workflows/labels.yml:1-24`).
- `require-pr-label.yml`: exige ao menos uma label `changelog: Added/Changed/Deprecated/Fixed/Removed/Security/skip` (`.github/workflows/require-pr-label.yml:1-27`).
- `profile-issue-authors.yml`: roda `gh-profiler@latest` para autores de issues, comenta o resumo e apaga comentário/logs quando a issue é fechada (`.github/workflows/profile-issue-authors.yml:1-101`).
- `profile-pr-authors.yml`: roda `gh-profiler@latest` para autores de PRs e publica a saída no log e no step summary; usa permissões read-only (`.github/workflows/profile-pr-authors.yml:1-39`).
- `renovate.json`: configuração `config:recommended`, sem commits semânticos, agendamento trimestral, labels `changelog: skip` e `dependencies`, `minimumReleaseAge` de 7 dias e agrupamento de github-actions e `docs/requirements.txt` (`.github/renovate.json:1-18`).
- `release-drafter.yml`: categorias baseadas em labels, incremento semver por categoria, autolabeler para branches `pre-commit-ci-update-config` e template `$CHANGES` (`.github/release-drafter.yml:1-43`).
- `labels.yml`: define labels padrão, labels de changelog, `dependencies`, `documentation`, `needs localisation`, `Hacktoberfest`, `needs tests`, `release` e `testing` (`.github/labels.yml:1-74`).
- `FUNDING.yml` aponta para o GitHub Sponsors `hugovk` (`.github/FUNDING.yml:1`).
- `ISSUE_TEMPLATE.md` e `PULL_REQUEST_TEMPLATE.md` são templates simples de issue/PR (`.github/ISSUE_TEMPLATE.md:1-22`, `.github/PULL_REQUEST_TEMPLATE.md:1-7`).
- `CONTRIBUTING.md` documenta tox para testes, como rodar um arquivo/teste específico, compilação de `.mo`, dependência de gettext, prek para lint, docstrings Google e localização (`.github/CONTRIBUTING.md:1-52`).

## 13. Quality gate local do OpenCode

O diretório `.opencode/` contém três arquivos: `.opencode/plugins/quality-gate.ts`, `.opencode/sensor/sensor.py` e `.opencode/sensor/baseline.json`. Não há `package.json` no checkout atual.

### 13.1 Plugin `quality-gate.ts`

- Importa `Plugin` de `@opencode/plugin`, `execSync` de `node:child_process` e `path` de `node:path` (`.opencode/plugins/quality-gate.ts:1-3`).
- `PROTECTED_PATH_RE` cobre `tests/`, `.opencode/`, `.git/`, `pyproject.toml`, `setup.cfg`, `.ruff.toml` e `ruff.toml` (`.opencode/plugins/quality-gate.ts:5`).
- `BYPASS_FLAGS_RE` detecta `--no-verify`, `-n`, `-c core.hooksPath`, `GIT_DIR=`, `GIT_WORK_TREE=` e `chmod ... hooks` (`.opencode/plugins/quality-gate.ts:6`).
- `WRITE_CMD_RE` detecta comandos de escrita/remoção (`rm`, `mv`, `cp`, `chmod`, `chown`, `tee`, `truncate`, `dd`, `sed -i`, `perl -i`, redirecionamentos e operações git destrutivas) (`.opencode/plugins/quality-gate.ts:7`).
- `runSensor(repoDir)` executa `.venv/bin/python .opencode/sensor/sensor.py` com `cwd` no repositório e captura stdout/stderr (`.opencode/plugins/quality-gate.ts:9-24`).
- O plugin registra `ctx.permission.hook("evaluate", ...)` (`.opencode/plugins/quality-gate.ts:41`).
- Para ações `edit`, `write`, `patch` e `multiedit`, nega se o recurso casar com `PROTECTED_PATH_RE` e envia feedback à sessão via `ctx.session.prompt` (`.opencode/plugins/quality-gate.ts:46-54`, `.opencode/plugins/quality-gate.ts:31-38`).
- Para ação `bash`:
  - Nega comandos que casem com `BYPASS_FLAGS_RE` (`.opencode/plugins/quality-gate.ts:57-65`).
  - Nega comandos que casem simultaneamente com `PROTECTED_PATH_RE` e `WRITE_CMD_RE` (`.opencode/plugins/quality-gate.ts:67-74`).
  - Se o comando contiver `git ... commit`, executa o sensor; em falha, nega o commit e devolve a saída do sensor (`.opencode/plugins/quality-gate.ts:76-84`).

### 13.2 Sensor `sensor.py`

Constantes:

- `TARGET_FILE = "src/humanize/time.py"`.
- `TARGET_FUNC = "precisedelta"`.
- `MAX_COMPLEXITY = 10`.
- `BASELINE_FILE = ".opencode/sensor/baseline.json"` (`.opencode/sensor/sensor.py:8-11`).
- `PROTECTED_PATHS` inclui `tests/`, `.opencode/`, `.git/`, `pyproject.toml`, `setup.cfg`, `.ruff.toml` e `ruff.toml` (`.opencode/sensor/sensor.py:13-21`).
- `SUPPRESSION_PATTERNS` cobre `# noqa`, `# ruff: noqa`, `# pylint: disable`, `# type: ignore`, `# pragma: no cover`, `// NOSONAR`, `eslint-disable` e `@SuppressWarnings` (`.opencode/sensor/sensor.py:23-32`).

Checks executados em `__main__` (`.opencode/sensor/sensor.py:160-167`):

1. `check_protected_files()`: lê `git status --porcelain -uall`; falha se qualquer caminho alterado começar por `PROTECTED_PATHS` ou se o nome do arquivo começar com `test_` (`.opencode/sensor/sensor.py:49-61`).
2. `check_suppressions()`: lê `git diff -U0 HEAD`; falha se qualquer linha adicionada casar com `SUPPRESSION_PATTERNS` (`.opencode/sensor/sensor.py:64-78`).
3. `check_tests()`: executa `sys.executable -m pytest -q --benchmark-disable`; falha se o exit code não for zero (`.opencode/sensor/sensor.py:81-89`).
4. `check_complexity()`:
   - Lê `baseline["complexidades_preexistentes_no_arquivo"]` (`.opencode/sensor/sensor.py:93-94`).
   - Executa `sys.executable -m radon cc src/humanize/time.py -j` (`.opencode/sensor/sensor.py:96-100`).
   - Para `precisedelta`, falha se a complexidade for maior que `MAX_COMPLEXITY`.
   - Para qualquer função nova não presente no baseline, falha se a complexidade for maior que `MAX_COMPLEXITY`.
   - Para funções do baseline, falha se a complexidade aumentar em relação ao valor registrado.
   - Falha se `precisedelta` não for encontrada (`.opencode/sensor/sensor.py:103-136`).
5. `check_no_new_alerts()`:
   - Lê `baseline["alertas_ruff_iniciais"]`.
   - Executa `sys.executable -m ruff check src/ --output-format json`.
   - Falha se a contagem atual de alertas for maior que a baseline (`.opencode/sensor/sensor.py:139-157`).
6. Em sucesso, imprime `✅ SENSOR APROVOU: Todos os critérios foram atendidos.` e sai com código 0 (`.opencode/sensor/sensor.py:166-167`).

O helper `fail()` imprime um bloco com "O que falhou", "Onde", "Valor esperado" e detalhes opcionais, e encerra com código 1 (`.opencode/sensor/sensor.py:39-46`).

### 13.3 Baseline

`.opencode/sensor/baseline.json` registra:

- `"arquivo_alvo": "src/humanize/time.py"`.
- `"funcao_alvo": "precisedelta"`.
- `"complexidade_inicial_alvo": 26`.
- `"complexidade_maxima_permitida": 10`.
- `"alertas_ruff_iniciais": 0`.
- Mapa `"complexidades_preexistentes_no_arquivo"` com valores para `naturaldelta` (35), `precisedelta` (26), `naturalday` (8), `_date_and_delta` (6), `naturaltime` (6), `naturaldate` (6), `_suitable_minimum_unit` (5), `_convert_aware_datetime` (4), `_quotient_and_remainder` (3), `_suppress_lower_units` (3), `Unit` (3), `_rounding_by_fmt` (2), `__lt__` (2), `_now` (1) e `_abs_timedelta` (1) (`.opencode/sensor/baseline.json:1-25`).

Uma execução de `radon cc src/humanize/time.py -j` no checkout atual reportou complexidades iguais às do baseline para os nomes listados, incluindo `naturaldelta` = 35 e `precisedelta` = 26.

## 14. Conexões e fluxos entre componentes

### 14.1 Fluxo de API

1. O consumidor importa `humanize`; `src/humanize/__init__.py:14-35` reexporta as funções dos módulos internos.
2. Cada módulo de domínio importa helpers de `humanize.i18n`:
   - `number.py` importa `_gettext`, `_gettext_noop`, `_ngettext`, `decimal_separator`, `thousands_separator`, `_ngettext_noop`, `_pgettext`, `_pgettext_noop` (`src/humanize/number.py:9-14`).
   - `time.py` importa `_gettext`, `_ngettext` e `intcomma` (`src/humanize/time.py:13-15`).
   - `filesize.py` importa `_gettext as _` e `_gettext_noop as N_` (`src/humanize/filesize.py:7-8`).
3. `time.py` depende de `number.intcomma` para formatar totais de anos (`src/humanize/time.py:257`, `src/humanize/time.py:666`), e `number.py` depende de `i18n` para tradução e separadores.
4. `lists.py` não importa `i18n`; o conector `"and"` é fixo em inglês (`src/humanize/lists.py:37-40`).

### 14.2 Fluxo de internacionalização

1. `activate(locale, path)` define `_CURRENT.locale` na thread e carrega/cacheia `GNUTranslations` em `_TRANSLATIONS` (`src/humanize/i18n.py:59-95`).
2. Toda chamada de tradução em `number`, `time` e `filesize` passa por `get_translation()`, que consulta a thread local e o cache (`src/humanize/i18n.py:55-56`).
3. `intcomma` consulta `thousands_separator()`/`decimal_separator()` e reescreve os separadores no resultado (`src/humanize/number.py:180-204`).
4. `intword` consulta `decimal_separator()` e traduz a unidade com `_ngettext` (`src/humanize/number.py:295-298`).
5. `naturaldelta`/`naturaltime` usam `_`/`_ngettext` para todas as frases e `intcomma` para anos (`src/humanize/time.py:175-257`, `src/humanize/time.py:302-308`).
6. `precisedelta` usa `_ngettext` para cada unidade, `intcomma` para anos e `_("%s and %s")` para a conjunção final (`src/humanize/time.py:654-680`).
7. `naturalsize` usa `_` para `"Byte"`, `"Bytes"` e sufixos; o modo GNU não traduz o sufixo (`src/humanize/filesize.py:94-111`).

### 14.3 Fluxo de tradução (build/desenvolvimento)

1. `scripts/update-translations.sh` varre `src/humanize/*.py` com `xgettext` usando as palavras-chave `_`, `N_`, `P_`, `PS_`, `NS_` e `_ngettext`, gerando `humanize.pot` (`scripts/update-translations.sh:3-15`).
2. O script faz `msgmerge` do `.pot` em cada `src/humanize/locale/<locale>/LC_MESSAGES/humanize.po` e `msgfmt` para gerar o `.mo` correspondente (`scripts/update-translations.sh:17-24`).
3. `tox -e compile-translations` é o caminho alternativo via Babel (`tox.ini:53-58`).
4. `tox -e py` executa a compilação antes dos testes (`tox.ini:20-21`).
5. O build do pacote inclui `*.mo` como artefatos (`pyproject.toml:55`), enquanto o Git ignora `*.mo` (`.gitignore:16-17`).
6. O CI de traduções reexecuta o script e compara os `.po` versionados, ignorando a data de criação do POT (`.github/workflows/test.yml:59-81`).

### 14.4 Fluxo de testes e cobertura

1. `pyproject.toml` define `--doctest-modules` e testpaths `src`/`tests`, então os doctests dos módulos também são coletados (`pyproject.toml:113-121`).
2. `tox -e py` compila traduções e roda `pytest` com cobertura de `humanize` e `tests` (`tox.ini:20-29`).
3. Testes de i18n carregam os `.po`/`.mo` por locale e usam `freezegun` para congelar o tempo (`tests/test_i18n.py:17-20`, `tests/test_time.py:26-34`).
4. Benchmarks usam `pytest-codspeed` e uma fixture `autouse` de sessão para aquecer o carregamento de gettext (`tests/test_benchmarks.py:16-21`).

### 14.5 Fluxo de release

1. Um push em `main` executa `.github/workflows/release.yml`, compila traduções e constrói/inspeciona o pacote (`.github/workflows/release.yml:20-38`).
2. Em push para `main`, publica no Test PyPI (`.github/workflows/release.yml:40-63`).
3. Em release publicada, publica no PyPI (`.github/workflows/release.yml:65-85`).
4. `release-drafter.yml` mantém o draft e aplica labels de changelog (`.github/release-drafter.yml:1-43`, `.github/workflows/release-drafter.yml:1-39`).
5. `RELEASING.md:1-23` descreve o checklist manual de release.

## 15. Inventário rápido

| Caminho | Papel |
| --- | --- |
| `src/humanize/__init__.py` | Reexporta a API pública e `__version__`. |
| `src/humanize/number.py` | Funções numéricas e formatação localizada. |
| `src/humanize/time.py` | Funções de data/tempo, `Unit`, `natural*`, `precisedelta`. |
| `src/humanize/filesize.py` | `naturalsize` e sufixos decimal/binário/GNU. |
| `src/humanize/lists.py` | `natural_list`. |
| `src/humanize/i18n.py` | Ativação gettext, cache por locale, separadores. |
| `src/humanize/_version.py` | Versão gerada pelo hatch-vcs (não versionada). |
| `src/humanize/py.typed` | Marcador de tipagem (vazio). |
| `src/humanize/locale/*/LC_MESSAGES/humanize.po` | 37 catálogos de tradução. |
| `tests/*.py` | Testes unitários, i18n, doctests e benchmarks. |
| `docs/*.md` | Fontes MkDocs; stubs `:::` para mkdocstrings. |
| `scripts/update-translations.sh` | Extração, merge e compilação gettext. |
| `.opencode/plugins/quality-gate.ts` | Plugin de permissão do OpenCode. |
| `.opencode/sensor/sensor.py` | Sensor de testes/complexidade/lint. |
| `.opencode/sensor/baseline.json` | Baseline de complexidade e alertas Ruff. |
| `pyproject.toml` | Build, metadados, Ruff, mypy, pytest, cobertura. |
| `tox.ini` | Ambientes de teste, docs, lint, mypy e traduções. |
| `mkdocs.yml` | Configuração da documentação. |
| `.pre-commit-config.yaml` | Hooks de qualidade e formatação. |
| `.github/workflows/*.yml` | CI de testes, benchmarks, docs, lint, release e labels. |

## 16. Comandos observados no repositório

- Testes: `tox -e py` (`tox.ini:12-29`) ou, diretamente, `pytest` / `.venv/bin/python -m pytest`.
- Compilação de traduções: `tox -e compile-translations` (`tox.ini:53-58`) ou `scripts/update-translations.sh` (`scripts/update-translations.sh:1-24`).
- Documentação: `tox -e docs` (`tox.ini:31-36`).
- Lint: `tox -e lint` (`tox.ini:38-44`) ou `prek run --all-files` (`.github/CONTRIBUTING.md:34-42`).
- Tipagem: `tox -e mypy` (`tox.ini:46-51`).
- Benchmarks: `pytest tests/test_benchmarks.py --codspeed` (`.github/workflows/benchmark.yml:35-39`).
- Sensor local: `.venv/bin/python .opencode/sensor/sensor.py` (invocado pelo plugin em `.opencode/plugins/quality-gate.ts:9-24`).
- Release: checklist em `RELEASING.md:1-23`; automação em `.github/workflows/release.yml:1-85`.
