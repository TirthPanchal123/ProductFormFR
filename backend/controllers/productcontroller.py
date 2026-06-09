from fastapi import Response
from backend.models.productmodel import Product
from backend.dbConnect import productCollection
from bson import ObjectId

async def create_product(product, response):
    try:
        resp = await productCollection.insert_one(product.dict())
        return{
            "isSucess": True,
            "message": "product added successfully",
            "productID": str(resp.inserted_id)
        }

    except Exception as e:
        response.status_code = 500

        return {
            "isSuccess": False,
            "message": "Something went wrong",
            "error": str(e)
        }


async def get_products(response):
    try:
        products =[]
        async for product in productCollection.find ():
            product["id"] = str(product["_id"])
            del product["_id"]
            products.append(product)

        response.status_code = 200

        return {
            "isSuccess": True,
            "message": "Products fetched successfully",
            "products": products
        }

    except Exception as e:
        response.status_code = 500

        return {
            "isSuccess": False,
            "message": "Something went wrong",
            "error": str(e)
        }
    


async def get_product_by_id(id , response):
    try:
        product = await productCollection.find_one({"_id" : ObjectId(id)})
        if product:
            product["id"] = str(product["_id"])
            del product["_id"]
            response.status_code = 200
            return{
                "isSuccess": True,
                "message" : "product retrieved successfully",
                "products" : product
        }
        else:
            response.status_code = 404
            return{
            "isSuccess": False,
            "message" : "product not found",
        }
    except Exception as e:
        response.status_code = 500

        return {
            "isSuccess": False,
            "message": " an error occurred while getting the product",
            "error": str(e)
        }


async def delete_product(id, response):
    try:
        resp = await productCollection.delete_one({"_id": ObjectId(id)})
        if resp.deleted_count == 1:
            response.status_code = 200
            return {"isSuccess": True, "message": "product deleted successfully"}
        else:
            response.status_code = 404
            return {"isSuccess": False, "message": "product not found"}
    except Exception as e:
        response.status_code = 500
        return {"isSuccess": False, "message": "an error occurred while deleting", "error": str(e)}


async def update_product(id, product: Product, response):
    try:
        update_data = product.dict()
        # do not allow updating the id field stored in DB
        if "id" in update_data:
            update_data.pop("id")

        resp = await productCollection.update_one({"_id": ObjectId(id)}, {"$set": update_data})
        if resp.modified_count == 1:
            response.status_code = 200
            return {"isSuccess": True, "message": "product updated successfully"}
        else:
            # could be no changes or not found
            existing = await productCollection.find_one({"_id": ObjectId(id)})
            if existing:
                response.status_code = 200
                return {"isSuccess": True, "message": "no changes made"}
            else:
                response.status_code = 404
                return {"isSuccess": False, "message": "product not found"}
    except Exception as e:
        response.status_code = 500
        return {"isSuccess": False, "message": "an error occurred while updating", "error": str(e)}