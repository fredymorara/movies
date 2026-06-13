import json
import os

replacements = {
    "flex-shrink-0": "shrink-0",
    "z-[100]": "z-100",
    "bg-gradient-to-br": "bg-linear-to-br",
    "ease-[var(--ease-spring)]": "ease-spring",
    "bg-gradient-to-r": "bg-linear-to-r",
    "from-[#030305]": "from-bg-primary",
    "bg-gradient-to-l": "bg-linear-to-l",
    "rounded-[2rem]": "rounded-4xl",
    "group-hover/item:shadow-[0_20px_40px_rgba(0,0,0,0.5),_0_0_20px_rgba(255,255,255,0.05)]": "group-hover/item:shadow-[0_20px_40px_rgba(0,0,0,0.5),0_0_20px_rgba(255,255,255,0.05)]",
    "rounded-[calc(2rem-0.375rem)]": "rounded-[1.625rem]",
    "bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))]": "bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))]",
    "bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))]": "bg-[radial-gradient(circle_at_bottom_left,var(--tw-gradient-stops))]",
    "bg-gradient-to-t": "bg-linear-to-t",
    "shadow-[0_20px_40px_rgba(0,0,0,0.5),_0_0_20px_rgba(255,255,255,0.05)]": "shadow-[0_20px_40px_rgba(0,0,0,0.5),0_0_20px_rgba(255,255,255,0.05)]",
    "aspect-[2/3]": "aspect-2/3",
    "rounded-[calc(2rem-0.5rem)]": "rounded-3xl",
    "rounded-[1.5rem]": "rounded-3xl",
    "group-hover:shadow-[0_20px_40px_rgba(0,0,0,0.6),_0_0_20px_rgba(255,255,255,0.03)]": "group-hover:shadow-[0_20px_40px_rgba(0,0,0,0.6),0_0_20px_rgba(255,255,255,0.03)]",
    "delay-[50ms]": "delay-50",
    "shadow-[0_20px_60px_rgba(0,0,0,0.6),_0_0_20px_rgba(255,255,255,0.05)]": "shadow-[0_20px_60px_rgba(0,0,0,0.6),0_0_20px_rgba(255,255,255,0.05)]",
    "bg-[radial-gradient(circle_at_center,_rgba(239,68,68,0.1)_0%,_#0a0a0a_70%)]": "bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.1)_0%,#0a0a0a_70%)]",
}

files_to_fix = [
    r"c:\Users\moman\.gemini\antigravity\scratch\streamvault\src\app\movie\[id]\page.tsx",
    r"c:\Users\moman\.gemini\antigravity\scratch\streamvault\src\components\AppLoader.tsx",
    r"c:\Users\moman\.gemini\antigravity\scratch\streamvault\src\components\CommentsSection.tsx",
    r"c:\Users\moman\.gemini\antigravity\scratch\streamvault\src\components\ContentRow.tsx",
    r"c:\Users\moman\.gemini\antigravity\scratch\streamvault\src\components\ContinueWatchingRow.tsx",
    r"c:\Users\moman\.gemini\antigravity\scratch\streamvault\src\components\DetailHero.tsx",
    r"c:\Users\moman\.gemini\antigravity\scratch\streamvault\src\components\Footer.tsx",
    r"c:\Users\moman\.gemini\antigravity\scratch\streamvault\src\components\HeroSection.tsx",
    r"c:\Users\moman\.gemini\antigravity\scratch\streamvault\src\components\MediaCard.tsx",
    r"c:\Users\moman\.gemini\antigravity\scratch\streamvault\src\components\Navbar.tsx",
    r"c:\Users\moman\.gemini\antigravity\scratch\streamvault\src\components\SkeletonLoader.tsx",
    r"c:\Users\moman\.gemini\antigravity\scratch\streamvault\src\components\VideoPlayer.tsx",
]

for filepath in files_to_fix:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    for old, new in replacements.items():
        content = content.replace(old, new)
        
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

print("Done with basic replacements")
