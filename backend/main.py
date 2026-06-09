from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from backend.models.productmodel import Product
from backend.controllers.productcontroller import (
    create_product,
    get_products,
    get_product_by_id,
    delete_product,
    update_product,
)


app = FastAPI()

# Enable CORS for local development (adjust origins for production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/addproducts")
async def add_product(product: Product , response : Response):
    return await create_product(product , response)


@app.get("/getproducts")
async def fetch_products(response: Response):
    return await get_products(response)



@app.get("/getproducts_by_id/{id}")
async def fetch_products(id:str ,response: Response):
    return await get_product_by_id(id ,response)






@app.delete("/deleteproduct/{id}")
async def remove_product(id: str, response: Response):
    return await delete_product(id, response)


@app.put("/updateproduct/{id}")
async def edit_product(id: str, product: Product, response: Response):
    return await update_product(id, product, response)

