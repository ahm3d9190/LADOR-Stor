import os
import shutil

# Paths
source_logo = r"C:\Users\MK\.gemini\antigravity\brain\053c7e51-6715-44b7-8272-0451c123d043\media__1780920923042.png"
frontend_public = r"d:\ahmed\My project\agins google\lador-store\frontend\public"
backend_public = r"d:\ahmed\My project\agins google\lador-store\backend\public"

def main():
    if not os.path.exists(source_logo):
        print(f"Error: Source logo file not found at: {source_logo}")
        return

    # Ensure directories exist
    os.makedirs(frontend_public, exist_ok=True)
    os.makedirs(backend_public, exist_ok=True)

    # Copy logo.png
    shutil.copy(source_logo, os.path.join(frontend_public, "logo.png"))
    shutil.copy(source_logo, os.path.join(backend_public, "logo.png"))

    # Copy favicon.png
    shutil.copy(source_logo, os.path.join(frontend_public, "favicon.png"))
    shutil.copy(source_logo, os.path.join(frontend_public, "favicon.ico")) # fallback
    
    print("---------------------------------------------------------")
    print("Success: Logo copied successfully as logo.png and favicon.png")
    print(f"Destination 1: {frontend_public}")
    print(f"Destination 2: {backend_public}")
    print("---------------------------------------------------------")

if __name__ == "__main__":
    main()
