from fastapi import FastAPI

from models.user import User
from database import Base, engine
from routers.auth import router as auth_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="InvestIQ AI")

app.include_router(auth_router)


@app.get("/")
def home():
    return {"message": "InvestIQ AI Backend Running 🚀"}