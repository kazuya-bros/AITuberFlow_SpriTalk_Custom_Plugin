# AITuberFlow SpriTalk Plugin

AITuberFlow用のSpriTalk連携カスタムプラグインです。

## SpriTalk Send（出力ノード）

SpriTalkにメッセージを送信するノードです。

- **入力**: message（テキスト）
- **出力**: response（APIレスポンス）、status（HTTPステータスコード）
- **設定**: SpriTalk URL、Character ID、Emotion ID、Voice ID、Interrupt、Timeout

## インストール

`spritalk-send/` をAITuberFlowの `plugins/` ディレクトリにコピーしてください。

```
AITuberFlow/
  plugins/
    spritalk-send/
      manifest.json
      node.ts
```

コピー後、AITuberFlowを**完全に再起動**（サーバープロセスをCtrl+Cで停止→再起動）するとノード一覧に表示されます。

## ワークフロー例

### 基本パターン

```
[Chat Input] → [LLM] → [SpriTalk Send]
```

1. **Chat Input**: ユーザーのメッセージ
2. **LLM**: テキストで応答
3. **SpriTalk Send**: メッセージをSpriTalkに送信

### セットアップ手順

#### 1. LLM ノード
- System Prompt: キャラクターの性格を設定
- 普通のテキストで応答させるだけでOK

#### 2. SpriTalk Send ノード
- **SpriTalk URL**: SpriTalkサーバーのURL（デフォルト: `http://127.0.0.1:51234`）
- **Character ID**: SpriTalkのキャラクターID（必須）
- **Emotion ID**: 感情ID（必須。省略すると前回送信時の値が継続されます）
- **Voice ID**: 音声ID（必須。省略すると前回送信時の値が継続されます）
- **Interrupt**: 再生中の音声を中断して送信するか
- **Timeout**: リクエストタイムアウト（ミリ秒）

#### 接続
- LLM の **Response** → SpriTalk Send の **Message**

## 制限事項

> **Character ID・Emotion ID・Voice ID はノードの設定値（config）として固定で指定する方式です。**
> ワークフロー内の他ノードから動的に値を受け取ることはできません。
> AITuberFlowのカスタムノードではconfigは静的な設定値のみに対応しており、入力ポートとして動的に渡す仕組みは現状サポートされていません。
> そのため、Emotion AnalyzerなどからのExpressionを受け取って感情を自動マッピングする機能は実装できていません。

## 前提条件

- AITuberFlow
- SpriTalkが起動していること（デフォルト: `http://127.0.0.1:51234`）

## ライセンス

MIT
