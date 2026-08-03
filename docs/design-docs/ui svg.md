# UI SVG

UI 用到的 SVG 

## 木质纹理（Wood Texture Pattern）

<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <defs>
    <pattern id="wood" width="40" height="40" patternUnits="userSpaceOnUse">
      <!-- 底色 -->
      <rect width="40" height="40" fill="#C4A484"/>
      <!-- 木纹线条 -->
      <path d="M0 8 Q10 6 20 8 T40 8" stroke="#A67C52" stroke-width="1.5" fill="none" opacity="0.6"/>
      <path d="M0 18 Q10 16 20 18 T40 18" stroke="#8B6914" stroke-width="1.2" fill="none" opacity="0.5"/>
      <path d="M0 28 Q12 26 22 28 T40 28" stroke="#A67C52" stroke-width="1.4" fill="none" opacity="0.55"/>
      <path d="M0 36 Q8 34 18 36 T40 36" stroke="#8B6914" stroke-width="1" fill="none" opacity="0.45"/>
      <!-- 细微竖向纹理 -->
      <path d="M5 0 V40" stroke="#B8956E" stroke-width="0.8" opacity="0.3"/>
      <path d="M25 0 V40" stroke="#B8956E" stroke-width="0.6" opacity="0.25"/>
    </pattern>
  </defs>
  <rect width="200" height="200" fill="url(#wood)"/>
</svg>

## 草地（Grass Field）

<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <defs>
    <linearGradient id="grassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#A8D86E"/>
      <stop offset="100%" stop-color="#7CB342"/>
    </linearGradient>
    <pattern id="grass" width="20" height="20" patternUnits="userSpaceOnUse">
      <rect width="20" height="20" fill="url(#grassGrad)"/>
      <!-- 细小草叶 -->
      <path d="M3 20 Q4 12 5 20" stroke="#6B9B37" stroke-width="1.2" fill="none" opacity="0.4"/>
      <path d="M9 20 Q10 10 11 20" stroke="#5D8A2E" stroke-width="1" fill="none" opacity="0.35"/>
      <path d="M15 20 Q16 13 17 20" stroke="#6B9B37" stroke-width="1.1" fill="none" opacity="0.4"/>
    </pattern>
  </defs>
  <rect width="200" height="200" fill="url(#grass)"/>
</svg>

## 帐篷（Tent）——橙色立体玩具风

<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <!-- 底部阴影 -->
  <ellipse cx="32" cy="56" rx="22" ry="5" fill="#000" opacity="0.15"/>
  
  <!-- 帐篷底部平台 -->
  <rect x="12" y="42" width="40" height="10" rx="2" fill="#F5E6C8"/>
  <rect x="12" y="42" width="40" height="4" rx="1" fill="#E8D5B0"/>
  
  <!-- 帐篷主体（橙色） -->
  <path d="M14 44 L32 12 L50 44 Z" fill="#FF8A3D"/>
  <!-- 高光面 -->
  <path d="M18 42 L32 16 L32 42 Z" fill="#FFB074" opacity="0.7"/>
  <!-- 暗面 -->
  <path d="M32 16 L46 42 L32 42 Z" fill="#E06A20" opacity="0.5"/>
  
  <!-- 帐篷门帘 -->
  <path d="M26 44 L32 28 L38 44 Z" fill="#FFF3E0" opacity="0.9"/>
  
  <!-- 顶部小旗杆装饰（可选） -->
  <circle cx="32" cy="12" r="2.5" fill="#FFCC80"/>
</svg>

## 树（Tree）——圆润松树

<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <!-- 底部阴影 -->
  <ellipse cx="32" cy="56" rx="14" ry="4" fill="#000" opacity="0.15"/>
  
  <!-- 树干 -->
  <rect x="28" y="40" width="8" height="16" rx="2" fill="#8D6E63"/>
  <rect x="28" y="40" width="8" height="5" rx="1" fill="#A1887F" opacity="0.6"/>
  
  <!-- 树冠底层 -->
  <ellipse cx="32" cy="38" rx="18" ry="12" fill="#2E7D32"/>
  <!-- 中层 -->
  <ellipse cx="32" cy="30" rx="15" ry="11" fill="#388E3C"/>
  <!-- 上层 -->
  <ellipse cx="32" cy="22" rx="11" ry="9" fill="#43A047"/>
  <!-- 顶部高光 -->
  <ellipse cx="28" cy="18" rx="6" ry="5" fill="#66BB6A" opacity="0.7"/>
  
  <!-- 轻微立体暗部 -->
  <ellipse cx="38" cy="34" rx="8" ry="6" fill="#1B5E20" opacity="0.25"/>
</svg>