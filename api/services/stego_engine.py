import io
from PIL import Image
import numpy as np

def lsb_embed(image_bytes: bytes, message: str) -> dict:
    """Embed a message into the least significant bit of the image."""
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    arr = np.array(img)

    # Convert message to binary, prefix with 32-bit length
    msg_bytes = message.encode('utf-8')
    msg_len = len(msg_bytes)
    
    # 32-bit integer length prefix + message bytes
    length_bin = format(msg_len, '032b')
    msg_bin = ''.join([format(b, '08b') for b in msg_bytes])
    full_bin = length_bin + msg_bin

    total_bits = len(full_bin)
    h, w, c = arr.shape
    capacity = h * w * c

    if total_bits > capacity:
        raise ValueError("Message too long for this image capacity.")

    # Flatten array for easier processing
    flat_arr = arr.flatten()
    
    pixels_modified = 0
    for i in range(total_bits):
        bit = int(full_bin[i])
        if (flat_arr[i] & 1) != bit:
            flat_arr[i] = (flat_arr[i] & ~1) | bit
            pixels_modified += 1

    # Reshape back and create image
    new_arr = flat_arr.reshape((h, w, c))
    new_img = Image.fromarray(new_arr.astype(np.uint8), "RGB")

    output = io.BytesIO()
    # Save as PNG to avoid lossy compression destroying LSBs
    new_img.save(output, format="PNG")
    output.seek(0)

    return {
        "image_bytes": output.getvalue(),
        "bits_used": total_bits,
        "capacity": capacity,
        "pixels_modified": pixels_modified
    }

def lsb_extract(image_bytes: bytes) -> dict:
    """Extract a message from the least significant bit of the image."""
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    flat_arr = np.array(img).flatten()

    if len(flat_arr) < 32:
        return {"message": "", "bits_read": 0}

    # Extract first 32 bits for length
    length_bin = ""
    for i in range(32):
        length_bin += str(flat_arr[i] & 1)
    
    msg_len = int(length_bin, 2)
    
    # Sanity check on length to avoid massive allocations
    if msg_len == 0 or msg_len > (len(flat_arr) - 32) // 8:
        return {"message": "", "bits_read": 32}

    total_bits = 32 + (msg_len * 8)
    msg_bin = ""
    for i in range(32, total_bits):
        msg_bin += str(flat_arr[i] & 1)

    msg_bytes = bytearray()
    for i in range(0, len(msg_bin), 8):
        byte = int(msg_bin[i:i+8], 2)
        msg_bytes.append(byte)

    try:
        message = msg_bytes.decode('utf-8')
    except UnicodeDecodeError:
        message = "<Binary or malformed payload>"

    return {
        "message": message,
        "bits_read": total_bits
    }

def image_histogram(image_bytes: bytes) -> dict:
    """Generate RGB histograms."""
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    arr = np.array(img)
    
    r_hist, _ = np.histogram(arr[:,:,0], bins=256, range=(0, 256))
    g_hist, _ = np.histogram(arr[:,:,1], bins=256, range=(0, 256))
    b_hist, _ = np.histogram(arr[:,:,2], bins=256, range=(0, 256))

    return {
        "r": r_hist.tolist(),
        "g": g_hist.tolist(),
        "b": b_hist.tolist(),
    }
