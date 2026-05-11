#!/usr/bin/env bash
set +e

GREEN=$'\033[0;32m'
RED=$'\033[0;31m'
YELLOW=$'\033[1;33m'
NC=$'\033[0m'

ok()   { printf "${GREEN}✓${NC} %s\n" "$1"; }
err()  { printf "${RED}✗${NC} %s\n" "$1"; }
warn() { printf "${YELLOW}⚠${NC} %s\n" "$1"; }

PASS=0
FAIL=0

check() {
  local label="$1"
  local cmd="$2"
  local hint="$3"
  if eval "$cmd" >/dev/null 2>&1; then
    ok "$label"
    PASS=$((PASS + 1))
  else
    err "$label"
    [ -n "$hint" ] && echo "  修复：$hint"
    FAIL=$((FAIL + 1))
  fi
}

echo ""
echo "Expo Demo 环境预检"
echo "===================="

required_node=$(cat .nvmrc 2>/dev/null || echo "20")
current_node=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1)
if [ -z "$current_node" ]; then
  err "Node 未安装或版本检测失败"
  echo "  修复：安装 Node 20+（建议 nvm install 20）"
  FAIL=$((FAIL + 1))
elif [ "$current_node" = "$required_node" ]; then
  ok "Node $current_node（匹配 .nvmrc）"
  PASS=$((PASS + 1))
else
  err "Node 版本不匹配（当前 ${current_node}，需要 ${required_node}）"
  echo "  修复：nvm install $required_node && nvm use $required_node"
  echo "  如果没装 nvm：brew install nvm 后 source ~/.zshrc"
  FAIL=$((FAIL + 1))
fi

npm_major=$(npm -v 2>/dev/null | cut -d. -f1)
if [ -n "$npm_major" ] && [ "$npm_major" -ge 9 ]; then
  ok "npm $(npm -v)"
  PASS=$((PASS + 1))
else
  err "npm 版本过老（需要 ≥ 9）"
  echo "  修复：npm install -g npm@latest"
  FAIL=$((FAIL + 1))
fi

if [ -f .env ]; then
  ok ".env 存在"
  PASS=$((PASS + 1))
  if grep -q "^EXPO_PUBLIC_DASHSCOPE_API_KEY=sk-" .env 2>/dev/null && \
     ! grep -q "^EXPO_PUBLIC_DASHSCOPE_API_KEY=sk-xxxxxxxxxxxxxxxxxxxx" .env 2>/dev/null; then
    ok ".env 已配 DashScope API key"
    PASS=$((PASS + 1))
  else
    warn ".env 中 DashScope key 是占位符（AI 聊天 Tab 不可用，其他功能仍可用）"
  fi
else
  err ".env 不存在"
  echo "  修复：cp .env.example .env 然后填入 DashScope key（https://dashscope.console.aliyun.com）"
  FAIL=$((FAIL + 1))
fi

for port in 8081 19000 19001 19002; do
  if lsof -i :$port -P -n -t >/dev/null 2>&1; then
    warn "端口 $port 已被占用（可能是上次的 Metro 没关）"
    echo "  修复：kill -9 \$(lsof -i :$port -t)"
  fi
done

if [ "$(uname)" = "Darwin" ]; then
  check "xcode-select" "xcode-select -p" "xcode-select --install"
  check "iOS 模拟器" "xcrun simctl list devices | grep -q 'iPhone'" "打开 Xcode 安装至少一个 iPhone 模拟器"
  check "Watchman" "command -v watchman" "brew install watchman"
fi

if command -v adb >/dev/null 2>&1; then
  ok "adb（Android SDK）"
  PASS=$((PASS + 1))
else
  warn "adb 未安装（如果你要测 Android，请装 Android Studio 后跑 sdkmanager）"
fi

check "可达 Expo CDN" "curl -sIf https://api.expo.dev > /dev/null" "检查网络代理"

# expo-doctor：抓 peer dep 缺失与版本错配（我们之前踩过 react-native-worklets / babel-preset-expo / expo-linking / expo-constants 都是这里能抓到的）
if [ -d node_modules ]; then
  if npx --no-install expo-doctor >/dev/null 2>&1; then
    ok "expo-doctor 全部检查通过"
    PASS=$((PASS + 1))
  else
    err "expo-doctor 检测到依赖问题"
    echo "  修复：npx expo-doctor 看详细，然后跑 'npx expo install --check' 自动校正版本"
    FAIL=$((FAIL + 1))
  fi
else
  warn "node_modules 不存在，跳过 expo-doctor（先跑 npm install）"
fi

echo ""
echo "===================="
echo "通过 $PASS · 失败 $FAIL"
echo ""

if [ $FAIL -gt 0 ]; then
  echo -e "${RED}请按提示修复后重跑 npm run preflight${NC}"
  exit 1
else
  echo -e "${GREEN}全部就绪。下一步：npm install && npm start${NC}"
  exit 0
fi
