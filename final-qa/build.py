"""Rebuild the friend package from the existing V7.4 exporter."""
from pathlib import Path
import subprocess,sys
root=Path(__file__).resolve().parents[1]
subprocess.run([sys.executable,'-B',str(root/'review-v74/build.py')],check=True)
