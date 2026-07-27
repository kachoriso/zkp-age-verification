# ZKP Age Verification Sample

ゼロ知識証明（Zero-Knowledge Proof: ZKP）を活用した、個人情報をサーバーに送らない年齢確認システムのサンプルアプリケーションです。

ユーザーの正確な生年月日はブラウザ内（ローカル）でのみ処理し、サーバーには「20歳以上であることの証明（Proof）」のみを送信して検証を行います。

## 技術スタック

- **ZKP Circuit:** Circom, snarkjs (Groth16)
- **Frontend:** React, TypeScript, Vite, axios
- **Backend:** Python, FastAPI, Uvicorn

## ディレクトリ構成

```text
.
├── zk-circuit/   # ZKP回路（Circom）および鍵生成スクリプト
├── frontend/     # Reactフロントエンドアプリ
└── backend/      # FastAPIバックエンド検証API
```

## 起動手順

### バックエンドの起動

```bash
cd backend

# 仮想環境の作成とライブラリのインストール
python -m venv venv
source venv/bin/activate
pip install fastapi uvicorn pydantic

# サーバー起動
uvicorn main:app --reload --port 8000
```

### フロントエンドの起動

```bash
cd frontend && npm install

# 開発サーバー起動
npm run dev
```

### 回路のコンパイルと鍵生成

ZKP回路（age_check.circom）を書き換えてテストしたい場合は、以下の手順で鍵の再生成を行ってください。

```bash
cd zk-circuit
npm install

# 回路のコンパイルと鍵生成
circom age_check.circom --wasm --r1cs
npx snarkjs powersoftau new bn128 12 pot12_0000.ptau -v
npx snarkjs powersoftau contribute pot12_0000.ptau pot12_0001.ptau --name="First contribution" -v
npx snarkjs powersoftau prepare phase2 pot12_0001.ptau pot12_final.ptau -v
npx snarkjs groth16 setup age_check.r1cs pot12_final.ptau age_check_0000.zkey
npx snarkjs zkey contribute age_check_0000.zkey age_check_final.zkey --name="Second contribution" -v
npx snarkjs zkey export verificationkey age_check_final.zkey verification_key.json

# 生成したファイルをフロントエンド・バックエンドへコピー
cp age_check_js/age_check.wasm ../frontend/public/
cp age_check_final.zkey ../frontend/public/
cp verification_key.json ../backend/
```