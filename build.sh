#!/bin/bash
# Build script for Jio TV Player module

echo "Building Jio TV Player module..."

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Create output directory
mkdir -p "$SCRIPT_DIR/dist"

# Create tar.gz archive
cd "$SCRIPT_DIR"
tar -czf "$SCRIPT_DIR/dist/jiotv-player.tar.gz" package.json inject.js

echo "✓ Player module packaged successfully: dist/jiotv-player.tar.gz"
echo ""
echo "Package location: $SCRIPT_DIR/dist/jiotv-player.tar.gz"
echo ""
echo "To install on your TV:"
echo "1. Transfer dist/jiotv-player.tar.gz to your TV (via USB or network)"
echo "2. Open TizenBrew app on your Samsung TV"
echo "3. Go to Modules -> Install from Zip/Tar"
echo "4. Select the file"