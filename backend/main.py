from fastapi import FastAPI
from routers.user import router as user_router
from models.user import User
from database import Base, engine
from routers.auth import router as auth_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="InvestIQ AI")

app.include_router(auth_router)
app.include_router(user_router)


@app.get("/")
def home():
    return {"message": "InvestIQ AI Backend Running 🚀"}