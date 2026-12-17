# Business Management API — Routes

Base URL local: http://localhost:3000

## Health check

### GET /health

Checks whether the API is running.

Response 200:

~~~json
{
  "status": "ok"
}
~~~

## Products

### GET /products

Lists products with pagination. The filters can be combined.

| Parameter | Required | Allowed values or default | Description |
|---|---:|---|---|
| page | No | Default: 1 | Page number; positive integer |
| limit | No | Default: 10; maximum: 100 | Number of products per page |
| category | No | Text | Filters by exact category |
| search | No | Text | Searches for a substring in the name or description |
| sortBy | No | name, price, quantityInStock; default: name | Field used for sorting |
| order | No | asc or desc; default: asc | Sort direction |

Example:

~~~text
GET /products?category=Periféricos&search=mouse&sortBy=price&order=desc&page=1&limit=10
~~~

Response 200:

~~~json
{
  "products": [
    {
      "id": "52bfe2be-acfa-489f-8976-452e7fc5c858",
      "name": "Mouse Gamer",
      "description": "Mouse com sensor óptico e iluminação RGB",
      "price": 249.9,
      "quantityInStock": 42,
      "category": "Periféricos",
      "createdAt": "2026-11-28T11:43:14.623Z",
      "updatedAt": "2026-12-02T18:44:21.345Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "totalProducts": 1,
    "totalPages": 1
  }
}
~~~

Invalid query parameters return 400.

### POST /products

Creates a product.

Request body:

~~~json
{
  "name": "Teclado Mecânico",
  "description": "Teclado mecânico com iluminação RGB",
  "price": 349.9,
  "quantityInStock": 12,
  "category": "Periféricos"
}
~~~

The price must be greater than zero. Stock quantity must be zero or greater.

Response 201 returns the created product, including its ID and timestamps. Invalid data returns 400.

### GET /products/low-stock

Lists products whose stock quantity is at or below the threshold.

| Parameter | Required | Rule |
|---|---:|---|
| threshold | Yes | Number greater than or equal to zero |

Example:

~~~text
GET /products/low-stock?threshold=5
~~~

Missing or invalid threshold returns 400.

### GET /products/:id

Returns a product by ID.

Example:

~~~text
GET /products/52bfe2be-acfa-489f-8976-452e7fc5c858
~~~

Returns 200 when found and 404 when the product does not exist.

### PATCH /products/:id

Updates one or more product fields. Send only the fields to change.

Example:

~~~text
PATCH /products/52bfe2be-acfa-489f-8976-452e7fc5c858
~~~

~~~json
{
  "price": 229.9,
  "description": "Mouse gamer atualizado"
}
~~~

Price must be greater than zero; stock quantity must be zero or greater. Invalid or empty body returns 400. Product not found returns 404.

### GET /products/:id/revisions

Returns the product's saved revisions, newest first. Each revision contains a snapshot of the product values before an update and the time it was recorded.

Example:

~~~text
GET /products/52bfe2be-acfa-489f-8976-452e7fc5c858/revisions
~~~

Response 200:

~~~json
[
  {
    "id": "4896b21f-5f9d-4932-9372-fed0724b36d2",
    "productId": "52bfe2be-acfa-489f-8976-452e7fc5c858",
    "name": "Mouse Gamer",
    "description": "Mouse sem fio com bateria recarregável",
    "price": 279.9,
    "quantityInStock": 43,
    "category": "Periféricos",
    "changedAt": "2026-12-17T22:36:27.872Z"
  }
]
~~~

Returns an empty array when the product has no saved revisions. Product not found returns 404.

## Stock movements

### POST /products/:id/stock-movements

Records an entry or loss and updates the product stock.

Example:

~~~text
POST /products/52bfe2be-acfa-489f-8976-452e7fc5c858/stock-movements
~~~

~~~json
{
  "type": "loss",
  "quantity": 1,
  "reason": "Embalagem danificada"
}
~~~

The type must be entry or loss. Quantity must be greater than zero. Reason is optional and, when provided, must contain 1 to 250 characters.

Response 201 includes the updated product and the saved movement. When omitted, reason is returned as null. Product not found returns 404; invalid data or insufficient stock returns 400.

### GET /products/:id/stock-movements

Lists a product movement history, with pagination, type and date filters. Newest movements come first.

| Parameter | Required | Allowed values or default | Description |
|---|---:|---|---|
| type | No | entry or loss | Filters by movement type |
| from | No | ISO 8601 timestamp | Inclusive start of the period |
| to | No | ISO 8601 timestamp | Inclusive end of the period |
| page | No | Default: 1 | Page number |
| limit | No | Default: 10; maximum: 100 | Movements per page |

Example:

~~~text
GET /products/52bfe2be-acfa-489f-8976-452e7fc5c858/stock-movements?type=entry&from=2026-12-02T18:34:00.000Z&to=2026-12-02T18:44:10.000Z&page=1&limit=10
~~~

Response 200 includes movements and pagination metadata: page, limit, totalMovements, and totalPages. Type and date filters also apply to the total count.

Invalid type, date, date range, or pagination parameters return 400. Product not found returns 404.

## Product deletion

The API does not provide a DELETE route for products.

