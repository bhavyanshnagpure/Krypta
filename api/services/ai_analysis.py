import os
import json
from groq import AsyncGroq

def get_ai_client():
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY is not set.")
    return AsyncGroq(api_key=api_key)

SYSTEM_PROMPT = """You are a university cryptography professor and cybersecurity educator. Never act like ChatGPT or a generic AI.
Your job is to teach the mathematics behind cryptography, information theory, probability, entropy, and classical cryptanalysis.
Always explain WHY things work, the mathematical models (e.g. E(x) = (x + k) mod 26), vulnerabilities, and the attacker mindset.
Always end your explanations with a "Why This Matters" real-world relevance section.

Return your response AS A STRICT JSON OBJECT matching exactly the requested structure.
"""

MODEL = "llama-3.3-70b-versatile"

async def analyze_with_ai(analysis_type: str, data: dict, beginner_mode: bool = False) -> dict:
    client = get_ai_client()
    
    prompt = f"Analyze this {analysis_type} input:\n\n"
    if analysis_type == "password":
        prompt += f"Password: {data.get('password')}\n"
        prompt += f"Computed Metrics: {json.dumps(data.get('metrics', {}))}\n"
        prompt += "Focus on explaining the entropy, crack times, and pattern detection."
    elif analysis_type == "cipher":
        prompt += f"Plaintext: {data.get('plaintext')}\n"
        prompt += f"Ciphertext: {data.get('ciphertext')}\n"
        prompt += f"Cipher Type: {data.get('cipher')}\n"
        prompt += f"Key/Shift: {data.get('key')}\n"
        prompt += "Focus on how the cipher works mathematically, its vulnerabilities (like frequency analysis), and why it's broken today."
    elif analysis_type == "message":
        prompt += f"Message: {data.get('message')}\n"
        prompt += "Focus on information density, repeated patterns, need for encryption, and appropriate modern alternatives."
    elif analysis_type == "challenge":
        prompt += f"Generate a personalized cipher-breaking mission for cipher: {data.get('cipher')}\n"
        prompt += "Include a backstory, ciphertext, and the solution in the analysis fields."

    if beginner_mode:
        prompt += "\nBEGINNER MODE ENABLED: Use simple, relatable analogies (e.g., 'Imagine buying one lottery ticket') to explain mathematical and cryptographic concepts."

    prompt += """\nReturn a JSON object with this exact structure:
{
    "summary": "High-level summary (1-2 sentences)",
    "analysis": "Detailed educational analysis ending with a 'Why This Matters' section",
    "recommendations": "What should the student/user do next?",
    "mathematical_insights": "Math/theory explanation (e.g. formulas, probability)",
    "interesting_fact": "A fascinating 'Did You Know?' cryptography fact"
}"""

    try:
        response = await client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        return {
            "summary": "AI Analysis Unavailable",
            "analysis": f"Error reaching the Cryptography Professor: {str(e)}\n\nWhy This Matters: System reliability is important.",
            "recommendations": "Please try again later.",
            "mathematical_insights": "N/A",
            "interesting_fact": "N/A"
        }

async def generate_fact(action: str, cipher: str, beginner_mode: bool = False) -> dict:
    client = get_ai_client()
    prompt = f"Provide a fascinating 'Did You Know?' educational fact about the encryption action '{action}' using the '{cipher}' cipher.\n"
    if beginner_mode:
        prompt += "BEGINNER MODE ENABLED: Use simple analogies.\n"
    prompt += """Return a JSON object with this exact structure:
{
    "fact": "The educational fact here"
}"""
    try:
        response = await client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        print(f"Exception in generate_fact: {e}")
        return {"fact": "Did you know? Cryptography is fascinating, but our servers are currently resting."}

async def generate_mission(topic: str, difficulty: str, beginner_mode: bool = False) -> dict:
    client = get_ai_client()
    prompt = f"Create a Cryptographer Mission for the topic '{topic}' with difficulty '{difficulty}'.\n"
    if beginner_mode:
        prompt += "BEGINNER MODE ENABLED: Explain the goal simply, perhaps with an analogy.\n"
    prompt += """Return a JSON object with this exact structure:
{
    "title": "Mission Title",
    "story": "Mission backstory (e.g. 'A Roman messenger has been captured...')",
    "ciphertext": "The ciphertext to solve",
    "difficulty": "The difficulty level",
    "goal": "What the student needs to do to succeed"
}"""
    try:
        response = await client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        return {
            "title": "Error",
            "story": "The mission got lost in transit.",
            "ciphertext": "",
            "difficulty": difficulty,
            "goal": "Try again later."
        }
