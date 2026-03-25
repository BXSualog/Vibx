import os

def check_png_files(directory):
    mislabeled_files = []
    for root, dirs, files in os.walk(directory):
        if 'node_modules' in dirs:
            dirs.remove('node_modules')
        if '.git' in dirs:
            dirs.remove('.git')
        if '.expo' in dirs:
            dirs.remove('.expo')
        if 'android' in dirs:
            dirs.remove('android')
            
        for file in files:
            if file.lower().endswith('.png'):
                filepath = os.path.join(root, file)
                try:
                    with open(filepath, 'rb') as f:
                        header = f.read(3)
                        if header == b'\xff\xd8\xff':
                            mislabeled_files.append(filepath)
                except Exception as e:
                    print(f"Error reading {filepath}: {e}")
    return mislabeled_files

if __name__ == "__main__":
    mislabeled = check_png_files('.')
    if mislabeled:
        print("Mislabeled files (JPEG as PNG):")
        for f in mislabeled:
            print(f)
    else:
        print("No mislabeled PNG files found (checked for JPEG headers).")
