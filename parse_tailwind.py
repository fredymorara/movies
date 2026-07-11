import re
import json

# Read home.html
with open('stitch_downloads/home.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Extract tailwind config
match = re.search(r'tailwind\.config\s*=\s*(\{.*?\})\s*</script>', html, re.DOTALL)
if not match:
    print('Could not find tailwind config')
    exit(1)
    
config_str = match.group(1)
# The config is JS object, need to make it valid JSON if possible, or just extract colors/spacing/fontFamily using regex
# Actually, since it has unquoted keys, json.loads won't work easily.
import ast
# ast.literal_eval won't work on unquoted JS keys.
