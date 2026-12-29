import os
from dotenv import load_dotenv

load_dotenv()


def normalize_origin(value: str) -> str:
    value = (value or "").strip().rstrip("/")
    if value and not value.startswith(("http://", "https://")):
        return f"https://{value}"
    return value


class Settings:
    app_name: str = os.getenv("APP_NAME", "PeerPrep API")
    app_env: str = os.getenv("APP_ENV", "development")
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./peerprep.db")
    frontend_origin: str = normalize_origin(
        os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
    )


settings = Settings()
