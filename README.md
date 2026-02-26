# Ollama Web Chat

一个基于 Ollama 和 DeepSeek-R1 模型的本地 AI 聊天 Web 应用。

## 特性

- 🌙 现代化深色主题 UI
- 📝 Markdown 渲染支持
- 📊 LaTeX 数学公式支持（`$...$`, `$$...$$` 等）
- 💻 代码高亮显示
- 🔄 流式输出，实时显示 AI 响应
- 📋 一键复制代码和文本
- 📱 响应式设计，支持移动端

## 界面预览

![界面预览](img/Snipaste_2026-02-26_18-01-31.png)

## 技术栈

- **后端**：FastAPI (Python)
- **前端**：原生 HTML + CSS + JavaScript
- **AI 引擎**：Ollama + DeepSeek-R1

## 环境要求

- Python 3.8+
- Ollama
- DeepSeek-R1 模型

## 快速开始

### 1. 安装 Ollama

参考 [Ollama 官方文档](https://github.com/ollama/ollama) 安装 Ollama。

### 2. 下载并运行模型

```bash
# 拉取 DeepSeek-R1 模型
ollama run deepseek-r1
```

### 3. 启动 Web 服务

```bash
cd ollama-web-chat
pip install -r requirements.txt
python main.py
```

### 4. 访问

打开浏览器访问：http://localhost:8000

## 项目结构

```
2_Ollama/
├── main.py              # FastAPI 后端服务
├── requirements.txt    # Python 依赖
├── static/
│   ├── index.html      # 前端页面
│   ├── script.js       # 前端逻辑
│   └── style.css       # 样式文件
└── WSL_Ubuntu_Ollama_DeepSeek_教程.md  # 部署教程
```

## 功能演示

### Markdown 支持
- 标题、粗体、斜体
- 列表（有序/无序）
- 链接、图片
- 表格

### 代码高亮
```python
def hello():
    print("Hello, World!")
```

### 数学公式
- 行内公式：$E = mc^2$
- 块级公式：$$\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}$$

## 许可证

MIT License
