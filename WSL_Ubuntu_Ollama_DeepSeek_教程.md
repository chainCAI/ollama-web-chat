# WSL Ubuntu + Ollama + 魔塔 DeepSeek-R1-1.5B 部署教程

---

## 1. 安装 Ollama

```bash
curl -fsSL https://ollama.com/install.sh | sh
ollama --version
```

---

## 2. 下载模型

### 方式 A：直接用 Ollama 拉取（网络要求高国外）

```bash
ollama run deepseek-r1:1.5b
```

### 方式 B：用虚拟环境 + modelscope 下载（推荐）

```bash
# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装 modelscope
pip install modelscope

# 下载模型
modelscope download --model deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B
```

### 方式 C：手动下载（网络不好时）

1. 访问：https://modelscope.cn/models/deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B/files
2. 下载模型文件到本地
3. 上传到 WSL：`~/models/DeepSeek-R1/`

---

## 3. 转换格式（Safetensors → GGUF）modelscope下载的才需要转

```bash
# 克隆 llama.cpp
git clone https://github.com/ggerganov/llama.cpp.git

# 激活虚拟环境（推荐，避免 pip 报错）
source ~/study/AIAppDev/2_Ollama/venv/bin/activate
pip install -r requirements.txt

# 模型路径（modelscope 下载的模型）
MODEL_DIR=~/.cache/modelscope/hub/models/deepseek-ai/DeepSeek-R1-Distill-Qwen-1___5B

# 转换格式（注意用 python3）
cd $MODEL_DIR
python3 ~/llama.cpp/convert_hf_to_gguf.py . --outtype f16 --outfile DeepSeek-R1-1.5B.gguf
```

---

## 4. 导入 Ollama

```bash
cd ~/models/DeepSeek-R1
echo 'FROM "./DeepSeek-R1-1.5B.gguf"' > Modelfile
ollama create deepseek-r1 -f Modelfile
```

---

## 5. 运行

```bash
ollama run deepseek-r1
```

---

## 常用命令

```bash
ollama list          # 查看模型
ollama show deepseek-r1   # 模型信息
ollama rm deepseek-r1     # 删除模型
```
