import os
from PIL import Image

def convert_to_png(filepath):
    print(f"Converting {filepath} to actual PNG...")
    try:
        img = Image.open(filepath)
        # Save as PNG (overwriting the original file with the same name)
        img.save(filepath, "PNG")
        print(f"Successfully converted {filepath}")
    except Exception as e:
        print(f"Error converting {filepath}: {e}")

def fix_mislabeled_files(directory):
    count = 0
    for root, dirs, files in os.walk(directory):
        # Skip some directories to be safe and faster
        if any(d in root for d in ['node_modules', '.git', '.expo', 'android']):
            continue
            
        for file in files:
            if file.lower().endswith('.png'):
                filepath = os.path.join(root, file)
                try:
                    with open(filepath, 'rb') as f:
                        header = f.read(3)
                        # Check for JPEG header
                        if header == b'\xff\xd8\xff':
                            convert_to_png(filepath)
                            count += 1
                except Exception as e:
                    print(f"Error reading {filepath}: {e}")
    return count

if __name__ == "__main__":
    count = fix_mislabeled_files('.')
    print(f"\nFixed {count} mislabeled files.")
