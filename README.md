# oclifcli

Template CLI chuẩn production sử dụng **oclif** (`@oclif/core` v5), TypeScript ESM (`NodeNext`), Zod validation và Vitest.

## Phiên bản thư viện đã cài đặt

- **Runtime**:
  - `@oclif/core`: `^5.1.17`
  - `@oclif/plugin-help`: `^7.0.12`
  - `zod`: `^4.6.7`
  - `dotenv`: `^18.0.10`
  - `picocolors`: `^1.1.1`
- **Dev & Quality**:
  - `oclif`: `^6.0.19`
  - `@oclif/test`: `^5.0.3`
  - `typescript`: `^6.0.3`
  - `tsx`: `^4.23.15`
  - `vitest`: `^5.1.2`
  - `@types/node`: `^26.6.12`
  - `eslint`: `^10.16.0`, `@eslint/js`: `^10.0.1`, `typescript-eslint`: `^8.75.0`, `eslint-config-prettier`: `^10.2.0`
  - `prettier`: `^3.10.2`
  - `husky`: `^9.1.7`, `lint-staged`: `^17.7.0`
  - `@commitlint/cli`: `^21.3.0`, `@commitlint/config-conventional`: `^21.3.0`

## Quick Start

```bash
npm install
npm run build
node ./bin/run.js --help
```

Chế độ phát triển (chạy trực tiếp TypeScript qua `tsx`):

```bash
npm run dev -- example --name Codex --count 2
```

## Lệnh & Flags

| Lệnh | Mô tả | Ví dụ |
| --- | --- | --- |
| `oclifcli example [TARGET]` | Chạy lệnh mẫu với Zod validation & config | `oclifcli example api --name Codex --count 2` |
| `oclifcli completion <SHELL>` | Sinh script completion (`bash`, `zsh`, `fish`, `powershell`) | `oclifcli completion bash` |
| `oclifcli help [COMMAND]` | Hiển thị trợ giúp | `oclifcli --help` |

### Global Flags

| Flag | Mô tả |
| --- | --- |
| `--json` | Xuất dữ liệu dạng JSON ra `stdout` |
| `-y, --yes` | Tự động xác nhận các prompt tương tác |
| `--no-input` | Tắt hoàn toàn prompt tương tác |
| `-v, --verbose` | Bật log debug ra `stderr` |
| `-q, --quiet` | Ẩn thông báo không thiết yếu |
| `-c, --config <PATH>` | Đường dẫn tới file cấu hình JSON |

### Ví dụ sử dụng POSIX / Pipe

```bash
# Xuất JSON và lọc bằng jq
node ./bin/run.js example --name Codex --count 2 --json | jq '.greetings'

# Tắt màu ANSI khi ghi log hoặc chạy trong CI
NO_COLOR=1 node ./bin/run.js example --name CI
```

## Cấu hình `.env` & Thứ tự ưu tiên

Thứ tự ưu tiên (cao xuống thấp):

| Thứ tự | Nguồn cấu hình |
| --- | --- |
| 1 | CLI Flags (`--verbose`, `--quiet`, `--config`) |
| 2 | Biến môi trường OS / file `.env` |
| 3 | File cấu hình cục bộ (`.oclifclirc.json` hoặc `config.json`) |
| 4 | Giá trị mặc định trong Zod schema (`src/config/env.ts`) |

Biến môi trường hỗ trợ trong `.env` / `.env.example`:

- `APP_ENV`: `development` | `staging` | `production` (mặc định: `development`)
- `LOG_LEVEL`: `debug` | `info` | `warn` | `error` (mặc định: `info`)
- `API_BASE_URL`: URL hợp lệ (mặc định: `http://localhost:3000/api`)

## Cấu trúc thư mục

```text
oclif_template/
├── .github/
│   └── pull_request_template.md
├── .husky/
│   ├── commit-msg
│   └── pre-commit
├── .vscode/
│   ├── extensions.json
│   └── settings.json
├── bin/
│   ├── dev.js
│   └── run.js
├── src/
│   ├── commands/
│   │   ├── completion.ts
│   │   └── example.ts
│   ├── config/
│   │   └── env.ts
│   ├── lib/
│   │   ├── base-command.ts
│   │   ├── config-loader.ts
│   │   ├── fs.ts
│   │   ├── printer.ts
│   │   └── prompt.ts
│   ├── services/
│   │   └── example-service.ts
│   └── index.ts
├── tests/
│   └── cli.test.ts
├── .env
├── .env.example
├── .gitignore
├── .nvmrc
├── .prettierignore
├── .prettierrc
├── AGENTS.md
├── CLAUDE.md
├── commitlint.config.js
├── eslint.config.js
├── package.json
├── README.md
└── tsconfig.json
```

## Scripts

- `npm run dev`: Chạy CLI ở chế độ dev bằng `tsx`
- `npm run build`: Biên dịch TypeScript sang `dist/` và tạo `oclif.manifest.json`
- `npm start`: Chạy CLI đã build (`node ./bin/run.js`)
- `npm run type-check`: Kiểm tra kiểu TypeScript (`tsc --noEmit`)
- `npm run lint`: Kiểm tra lint với ESLint v10 flat config
- `npm run format`: Định dạng mã nguồn bằng Prettier
- `npm test`: Chạy test suite với Vitest

## Conventional Commits

Dự án sử dụng `@commitlint/config-conventional` kết hợp Husky:

- `feat: ...` — Tính năng mới
- `fix: ...` — Sửa lỗi
- `refactor: ...` — Tái cấu trúc mã nguồn
- `docs: ...` — Cập nhật tài liệu
- `test: ...` — Bổ sung hoặc cập nhật test
- `chore: ...` — Cấu hình, tooling
