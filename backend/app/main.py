from fastapi import FastAPI

app = FastAPI(
    title="Inventory System",
    description="API para gestionar inventario",
    version="1.0.0"
)

@app.get("/")
def root():
    return {"message": "Inventory API funcionando"}