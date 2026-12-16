from contextlib import asynccontextmanager
from datetime import datetime
from typing import Annotated
from decimal import Decimal

from database import Base, engine, get_db
from fastapi import Depends, FastAPI, HTTPException, Path, Query, status
from fastapi.security import OAuth2PasswordRequestForm
import models
import schemas
from security import (
    create_access_token,
    get_current_user,
    get_password_hash,
    verify_password,
)
from sqlalchemy import select, func, case
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware

@asynccontextmanager
async def lifespan(app : FastAPI):
    Base.metadata.create_all(bind = engine)
    yield

app = FastAPI(title = "Inventory proyect", lifespan = lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post(
    "/users/",
    response_model = schemas.UserResponse,
    status_code = status.HTTP_201_CREATED,
)
def create_user(
    user: schemas.UserCreate, db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    email_already_used = db.scalar(
        select(models.Usuario).where(models.Usuario.email == user.email)
    )

    if email_already_used:
        raise HTTPException(
            status_code = status.HTTP_400_BAD_REQUEST,
            detail = "Correo ya registrado"
        )

    hashed = get_password_hash(user.password)
    user_data = user.model_dump()
    user_data.pop("password")
    user_data["password_hash"] = hashed

    db_user = models.Usuario(**user_data)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    return db_user

@app.post(
    "/auth/token",
    response_model = schemas.Token,
    status_code = status.HTTP_200_OK
)
def login_for_access_token(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: Annotated[Session, Depends(get_db)]
):
    stmt = select(models.Usuario).where(models.Usuario.email == form_data.username)
    user = db.scalar(stmt)

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciales incorrectas",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if not user:
        raise credentials_exception

    if not verify_password(form_data.password, user.password_hash):
        raise credentials_exception

    if not user.activo:
        raise credentials_exception

    access_token = create_access_token(data = {"sub" : str(user.email)})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post(
    "/providers/",
    response_model = schemas.ProviderResponse,
    status_code = status.HTTP_201_CREATED
)
def create_provider(
    provider: schemas.ProviderCreate, db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    email_already_used = db.scalar(
        select(models.Proveedor).where(models.Proveedor.email == provider.email)
    )

    if email_already_used:
        raise HTTPException(
            status_code = status.HTTP_400_BAD_REQUEST,
            detail = "Correo ya registrado"
        )

    rut_already_used = db.scalar(
        select(models.Proveedor).where(models.Proveedor.rut == provider.rut)
    )

    if rut_already_used:
        raise HTTPException(
            status_code = status.HTTP_400_BAD_REQUEST,
            detail = "Rut ya registrado"
        )

    provider_data = provider.model_dump()
    db_provider = models.Proveedor(**provider_data)
    db.add(db_provider)
    db.commit()
    db.refresh(db_provider)

    return db_provider

@app.get(
    "/providers/",
    response_model = list[schemas.ProviderResponse],
    status_code = status.HTTP_200_OK
)
def list_providers(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Proveedor)
    resultado = db.scalars(stmt).all()
    return resultado

@app.get(
    "/providers/{provider_id}",
    response_model = schemas.ProviderResponse,
    status_code = status.HTTP_200_OK
)
def get_provider(
    db: Annotated[Session, Depends(get_db)],
    provider_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Proveedor).where(models.Proveedor.proveedor_id == provider_id)
    provider = db.scalar(stmt)

    if not provider:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Proveedor no encontrado"
        )

    return provider

@app.put(
    "/providers/{provider_id}/",
    response_model = schemas.ProviderResponse,
    status_code = status.HTTP_200_OK
)
def put_provider(
    db: Annotated[Session, Depends(get_db)],
    provider_put: schemas.ProviderUpdate,
    provider_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Proveedor).where(models.Proveedor.proveedor_id == provider_id)
    provider = db.scalar(stmt)

    if not provider:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Proveedor no encontrado"
        )

    cambios = provider_put.model_dump(exclude_unset = True)

    if "email" in cambios:
        email_already_used = db.scalar(
            select(models.Proveedor).where(
                models.Proveedor.email == cambios["email"],
                models.Proveedor.proveedor_id != provider_id
            )
        )

        if email_already_used:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El correo ya está registrado por otro proveedor"
            )

    if "rut" in cambios:
        rut_already_used = db.scalar(
            select(models.Proveedor).where(
                models.Proveedor.rut == cambios["rut"],
                models.Proveedor.proveedor_id != provider_id
            )
        )

        if rut_already_used:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El RUT ya está registrado por otro proveedor"
            )

    for campo, valor in cambios.items():
        setattr(provider, campo, valor)

    db.commit()
    db.refresh(provider)
    return provider

@app.patch(
    "/providers/{provider_id}/status/",
    response_model = schemas.ProviderResponse,
    status_code = status.HTTP_200_OK
)
def patch_provider(
    db: Annotated[Session, Depends(get_db)],
    provider_patch: schemas.ProviderPatch,
    provider_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Proveedor).where(models.Proveedor.proveedor_id == provider_id)
    provider = db.scalar(stmt)

    if not provider:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Proveedor no encontrado"
        )
    
    provider.activo = provider_patch.activo

    db.commit()
    db.refresh(provider)
    return provider

@app.post(
    "/category/",
    response_model = schemas.CategoryResponse,
    status_code = status.HTTP_201_CREATED
)
def post_inventory(
    db: Annotated[Session, Depends(get_db)],
    category: schemas.CategoryCreate,
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    category_already_used = db.scalar(
        select(models.Categoria).where(models.Categoria.categoria_producto == category.categoria_producto)
    )

    if category_already_used:
        raise HTTPException(
            status_code = status.HTTP_400_BAD_REQUEST,
            detail = "Categoría ya existente"
        )

    category_data = category.model_dump()
    db_category = models.Categoria(**category_data)
    db.add(db_category)
    db.commit()
    db.refresh(db_category)

    return db_category

@app.get(
    "/category/",
    response_model = list[schemas.CategoryResponse],
    status_code = status.HTTP_200_OK
)
def get_category(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Categoria)
    resultado = db.scalars(stmt).all()

    return resultado

@app.get(
    "/category/{category_id}/",
    response_model = schemas.CategoryResponse,
    status_code = status.HTTP_200_OK
)
def get_catergory_id(
    db: Annotated[Session, Depends(get_db)],
    category_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Categoria).where(models.Categoria.categoria_id == category_id)
    category = db.scalar(stmt)

    if not category:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Categoría no encontrada"
        )

    return category

@app.patch(
    "/category/{category_id}/status/",
    response_model = schemas.CategoryResponse,
    status_code = status.HTTP_200_OK
)
def patch_provider(
    db: Annotated[Session, Depends(get_db)],
    category_patch: schemas.CategoryPatch,
    category_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Categoria).where(models.Categoria.categoria_id == category_id)
    category = db.scalar(stmt)

    if not category:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Categoría no encontrada"
        )
    
    category.activo = category_patch.activo

    db.commit()
    db.refresh(category)
    return category

@app.put(
    "/category/{category_id}/",
    response_model = schemas.CategoryResponse,
    status_code = status.HTTP_200_OK
)
def update_category(
    db: Annotated[Session, Depends(get_db)],
    category_update: schemas.CategoryUpdate,
    category_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Categoria).where(models.Categoria.categoria_id == category_id)
    category = db.scalar(stmt)

    if not category:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Categoría no encontrada"
        )

    category.categoria_producto = category_update.categoria_producto

    db.commit()
    db.refresh(category)
    return category

@app.post(
    "/products/",
    response_model=schemas.ProductResponse,
    status_code=status.HTTP_201_CREATED
)
def post_product(
    db: Annotated[Session, Depends(get_db)],
    product: schemas.ProductCreate,
    current_user: Annotated[
        models.Usuario,
        Depends(get_current_user)
    ]
):
    category_already_exists = db.scalar(
        select(models.Categoria).where(
            models.Categoria.categoria_id == product.categoria_id
        )
    )

    if not category_already_exists:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Categoría no existe"
        )

    if not category_already_exists.activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Categoría no está activa"
        )

    product_already_used = db.scalar(
        select(models.Producto).where(
            models.Producto.sku == product.sku
        )
    )

    if product_already_used:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Sku de producto ya registrado"
        )

    data_product = product.model_dump()
    db_product = models.Producto(**data_product)

    db.add(db_product)
    db.commit()
    db.refresh(db_product)

    return db_product

@app.get(
    "/products/",
    response_model = list[schemas.ProductResponse],
    status_code = status.HTTP_200_OK
)
def get_products(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Producto)
    resultado = db.scalars(stmt).all()

    return resultado

@app.get(
    "/products/{product_id}",
    response_model = schemas.ProductResponse,
    status_code = status.HTTP_200_OK
)
def get_products(
    db: Annotated[Session, Depends(get_db)],
    product_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Producto).where(models.Producto.producto_id == product_id)
    product = db.scalar(stmt)

    if not product:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Producto no encontrado"
        )

    return product

@app.patch(
    "/products/{product_id}/status/",
    response_model = schemas.ProductResponse,
    status_code = status.HTTP_200_OK
)
def get_product_id(
    db: Annotated[Session, Depends(get_db)],
    product_patch: schemas.ProductPatch,
    product_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Producto).where(models.Producto.producto_id == product_id)
    product = db.scalar(stmt)

    if not product:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Producto no encontrado"
        )
    
    product.activo = product_patch.activo

    db.commit()
    db.refresh(product)
    return product

@app.patch(
    "/products/{product_id}/",
    response_model=schemas.ProductResponse,
    status_code=status.HTTP_200_OK
)
def update_product(
    db: Annotated[Session, Depends(get_db)],
    product_update: schemas.ProductUpdate,
    product_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Producto).where(
        models.Producto.producto_id == product_id
    )
    product = db.scalar(stmt)

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Producto no encontrado"
        )

    cambios = product_update.model_dump(exclude_unset=True)

    if cambios.get("sku") is not None:
        stmt = select(models.Producto).where(
            models.Producto.sku == cambios["sku"],
            models.Producto.producto_id != product_id
        )
        sku_already_used = db.scalar(stmt)

        if sku_already_used:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="SKU ya en uso"
            )

    if cambios.get("categoria_id") is not None:
        stmt = select(models.Categoria).where(
            models.Categoria.categoria_id == cambios["categoria_id"]
        )
        category = db.scalar(stmt)

        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Categoría no encontrada"
            )

        if not category.activo:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Categoría no está activa"
            )

    # Detectar cambios de precios
    precio_compra_anterior = product.precio_compra
    precio_venta_anterior = product.precio_venta

    precio_compra_nuevo = cambios.get(
        "precio_compra", precio_compra_anterior
    )
    precio_venta_nuevo = cambios.get(
        "precio_venta", precio_venta_anterior
    )

    cambio_compra = precio_compra_nuevo != precio_compra_anterior
    cambio_venta = precio_venta_nuevo != precio_venta_anterior

    try:
        # Aplicar cambios al producto
        for campo, valor in cambios.items():
            setattr(product, campo, valor)

        # Registrar historial solamente si cambió algún precio
        if cambio_compra or cambio_venta:
            historial = models.HistorialPrecio(
                producto_id=product.producto_id,
                user_id=current_user.user_id,
                precio_compra_anterior=(
                    precio_compra_anterior if cambio_compra else None
                ),
                precio_compra_nuevo=(
                    precio_compra_nuevo if cambio_compra else None
                ),
                precio_venta_anterior=(
                    precio_venta_anterior if cambio_venta else None
                ),
                precio_venta_nuevo=(
                    precio_venta_nuevo if cambio_venta else None
                )
            )

            db.add(historial)

        db.commit()
        db.refresh(product)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno al modificar el producto"
        )

    return product

@app.post(
    "/entrys/",
    response_model = schemas.EntryResponse,
    status_code = status.HTTP_201_CREATED
)
def post_entrada(
    db: Annotated[Session, Depends(get_db)],
    entry: schemas.EntryCreate,
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.Proveedor).where(
        models.Proveedor.proveedor_id == entry.proveedor_id
    )
    provider_already_exists = db.scalar(stmt)

    if not provider_already_exists:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Proveedor no existe"
        )

    if not provider_already_exists.activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Proveedor no activo"
        )

    productos = []

    for detalle in entry.detalle_entrada:
        stmt = select(models.Producto).where(
            models.Producto.producto_id == detalle.producto_id
        )
        producto = db.scalar(stmt)

        if not producto:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Producto {detalle.producto_id} no encontrado"
            )

        if not producto.activo:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Producto {detalle.producto_id} no activo"
            )

        productos.append(detalle)

    data_entry = entry.model_dump(exclude={"detalle_entrada"})
    data_entry["user_id"] = current_user.user_id
    db_entry = models.EntradaInventario(**data_entry)
    db.add(db_entry)
    db.flush()

    # Crear detalles asociados al encabezado
    for detalle in productos:
        detalle_entrada = models.DetalleEntrada(
            producto_id=detalle.producto_id,
            cantidad=detalle.cantidad,
            costo_unitario=detalle.costo_unitario,
            entradainv_id=db_entry.entradainv_id
        )
        db.add(detalle_entrada)

    db.commit()
    db.refresh(db_entry)

    return db_entry

@app.get(
    "/entrys/",
    response_model = list[schemas.EntryResponse],
    status_code = status.HTTP_200_OK
)
def get_entrys(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.EntradaInventario)
    resultado = db.scalars(stmt).all()

    return resultado

@app.get(
    "/entrys/{entry_id}/",
    response_model = schemas.EntryResponse,
    status_code = status.HTTP_200_OK
)
def get_entrys_id(
    db: Annotated[Session, Depends(get_db)],
    entry_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.EntradaInventario).where(models.EntradaInventario.entradainv_id == entry_id)
    entrada = db.scalar(stmt)

    if not entrada:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Entrada no encontrada"
        )

    return entrada

@app.patch(
    "/entrys/{entry_id}/",
    response_model=schemas.EntryResponse,
    status_code=status.HTTP_200_OK
)
def patch_entrada(
    db: Annotated[Session, Depends(get_db)],
    entry_patch: schemas.EntryPatch,
    entry_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.EntradaInventario).where(
        models.EntradaInventario.entradainv_id == entry_id
    )
    entry = db.scalar(stmt)

    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Entrada no encontrada"
        )

    if entry.estado != "pendiente":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se pueden modificar operaciones confirmadas o anuladas"
        )

    cambios = entry_patch.model_dump(exclude_unset=True)
    detalles = cambios.pop("detalle_entrada", None)

    # Validar proveedor si se está modificando
    if "proveedor_id" in cambios:
        stmt = select(models.Proveedor).where(
            models.Proveedor.proveedor_id == cambios["proveedor_id"]
        )
        proveedor = db.scalar(stmt)

        if not proveedor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Proveedor no encontrado"
            )

        if not proveedor.activo:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Proveedor no activo"
            )

    # Validar productos si se están modificando los detalles
    productos = []

    if detalles is not None:
        for detalle in detalles:
            stmt = select(models.Producto).where(
                models.Producto.producto_id == detalle["producto_id"]
            )
            producto = db.scalar(stmt)

            if not producto:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Producto {detalle['producto_id']} no encontrado"
                )

            if not producto.activo:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Producto {detalle['producto_id']} no activo"
                )

            productos.append(detalle)

    # Aplicar cambios
    try:
        for campo, valor in cambios.items():
            setattr(entry, campo, valor)

        if detalles is not None:
            # Eliminar detalles anteriores
            entry.detalle_entrada.clear()

            # Agregar nuevos detalles
            for detalle in productos:
                db_detalle = models.DetalleEntrada(
                    producto_id=detalle["producto_id"],
                    cantidad=detalle["cantidad"],
                    costo_unitario=detalle["costo_unitario"]
                )

                entry.detalle_entrada.append(db_detalle)

        db.commit()
        db.refresh(entry)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno al modificar la entrada"
        )

    return entry

@app.post(
    "/exits/",
    response_model=schemas.ExitResponse,
    status_code=status.HTTP_201_CREATED
)
def post_salida(
    db: Annotated[Session, Depends(get_db)],
    exit: schemas.ExitCreate,
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    
    productos = {}
    cantidades_solicitadas = {}

    for detalle in exit.detalle_salida:
        stmt = select(models.Producto).where(
            models.Producto.producto_id == detalle.producto_id
        )
        producto = db.scalar(stmt)

        if not producto:
            raise HTTPException(
                status_code = status.HTTP_404_NOT_FOUND,
                detail = f"Producto {detalle.producto_id} no encontrado"
            )

        if not producto.activo:
            raise HTTPException(
                status_code = status.HTTP_400_BAD_REQUEST,
                detail = f"Producto {detalle.producto_id} no activo"
            )

        cantidad_total = cantidades_solicitadas.get(detalle.producto_id, 0)
        cantidad_total += detalle.cantidad

        if producto.stock_actual < cantidad_total:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Stock insuficiente para el producto {detalle.producto_id}. Disponible: {producto.stock_actual}, solicitado: {cantidad_total}"
            )

        cantidades_solicitadas[detalle.producto_id] = cantidad_total
        productos[producto.producto_id] = producto

    data_exit = exit.model_dump(exclude={"detalle_salida"})
    data_exit["user_id"] = current_user.user_id
    db_exit = models.SalidaInventario(**data_exit)
    db.add(db_exit)
    db.flush()

    for detalle in exit.detalle_salida:
        detalle_salida = models.DetalleSalida(
            producto_id = detalle.producto_id,
            cantidad = detalle.cantidad,
            precio_unitario = detalle.precio_unitario,
            salidainv_id = db_exit.salidainv_id
        )

        if detalle_salida.precio_unitario is None:
            detalle_salida.precio_unitario = productos[detalle.producto_id].precio_venta

        db.add(detalle_salida)

    db.commit()
    db.refresh(db_exit)

    return db_exit

@app.get(
    "/exits/",
    response_model = list[schemas.ExitResponse],
    status_code = status.HTTP_200_OK
)
def get_exits(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.SalidaInventario)
    resultado = db.scalars(stmt).all()

    return resultado

@app.get(
    "/exits/{exit_id}/",
    response_model = schemas.ExitResponse,
    status_code = status.HTTP_200_OK
)
def get_exits_id(
    db: Annotated[Session, Depends(get_db)],
    exit_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.SalidaInventario).where(models.SalidaInventario.salidainv_id == exit_id)
    salida = db.scalar(stmt)

    if not salida:
        raise HTTPException(
            status_code = status.HTTP_404_NOT_FOUND,
            detail = "Salida no encontrada"
        )

    return salida

@app.patch(
    "/exits/{exit_id}/",
    response_model=schemas.ExitResponse,
    status_code=status.HTTP_200_OK
)
def patch_salida(
    db: Annotated[Session, Depends(get_db)],
    exit_patch: schemas.ExitPatch,
    exit_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.SalidaInventario).where(
        models.SalidaInventario.salidainv_id == exit_id
    )
    salida = db.scalar(stmt)

    if not salida:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Salida no encontrada"
        )

    if salida.estado != "pendiente":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se pueden modificar operaciones confirmadas o anuladas"
        )

    cambios = exit_patch.model_dump(exclude_unset=True)
    detalles = cambios.get("detalle_salida")

    productos = {}
    cantidades_solicitadas = {}

    # Validar productos y stock
    if detalles is not None:
        # Recuperar cantidades anteriores de la salida
        cantidades_anteriores = {}

        for item in salida.detalle_salida:
            producto_id = item.producto_id

            cantidades_anteriores[producto_id] = (
                cantidades_anteriores.get(producto_id, 0) + item.cantidad
            )

        for detalle in detalles:
            stmt = select(models.Producto).where(
                models.Producto.producto_id == detalle["producto_id"]
            )
            producto = db.scalar(stmt)

            if not producto:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Producto {detalle['producto_id']} no encontrado"
                )

            if not producto.activo:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Producto {detalle['producto_id']} no activo"
                )

            cantidad_total = cantidades_solicitadas.get(
                detalle["producto_id"], 0
            ) + detalle["cantidad"]

            if producto.stock_actual < cantidad_total:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Stock insuficiente para el producto {detalle['producto_id']}. Disponible: {producto.stock_actual}, solicitado: {cantidad_total}"
                )

            cantidades_solicitadas[detalle["producto_id"]] = cantidad_total
            productos[producto.producto_id] = producto

        # Aplicar cambios
        try:
            if detalles is not None:
                # Eliminar detalles anteriores
                salida.detalle_salida.clear()

                # Agregar los nuevos detalles
                for detalle in detalles:
                    producto = productos[detalle["producto_id"]]

                    db_detalle = models.DetalleSalida(
                        producto_id=detalle["producto_id"],
                        cantidad=detalle["cantidad"],
                        precio_unitario=detalle["precio_unitario"]
                    )

                    salida.detalle_salida.append(db_detalle)

            print("ID salida antes del commit:", salida.salidainv_id)
            print("Cantidad de detalles:", len(salida.detalle_salida))

            db.commit()
            db.refresh(salida)

            print("ID salida después del commit:", salida.salidainv_id)

        except Exception as error:
            db.rollback()
            print("Error al modificar salida:", error)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al modificar la salida"
            )

        return salida


@app.post(
    "/entrys/{entry_id}/confirm/",
    response_model = schemas.EntryResponse,
    status_code = status.HTTP_200_OK
)
def entry_confirm(
    db: Annotated[Session, Depends(get_db)],
    entry_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.EntradaInventario).where(
        models.EntradaInventario.entradainv_id == entry_id
    )
    entrada_existente = db.scalar(stmt)

    if not entrada_existente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Entrada no encontrada"
        )

    if entrada_existente.estado != "pendiente":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La entrada no está pendiente"
        )

    if not entrada_existente.detalle_entrada:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede confirmar una entrada sin detalles"
        )

    try:
        # Primera fase: validar todos los productos
        productos = []

        for detalle in entrada_existente.detalle_entrada:
            stmt = select(models.Producto).where(
                models.Producto.producto_id == detalle.producto_id
            )
            producto = db.scalar(stmt)

            if not producto:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Producto {detalle.producto_id} no encontrado"
                )

            if not producto.activo:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Producto {detalle.producto_id} no activo"
                )

            productos.append((producto, detalle.cantidad))

        # Segunda fase: actualizar stock
        for producto, cantidad in productos:
            producto.stock_actual += cantidad

        # Confirmar entrada
        entrada_existente.estado = "confirmada"

        db.commit()
        db.refresh(entrada_existente)

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno al confirmar la entrada"
        )

    return entrada_existente


@app.post(
    "/entrys/{entry_id}/cancel/",
    response_model=schemas.EntryResponse,
    status_code=status.HTTP_200_OK
)
def entry_cancel(
    db: Annotated[Session, Depends(get_db)],
    entry_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.EntradaInventario).where(
        models.EntradaInventario.entradainv_id == entry_id
    )

    entrada_existente = db.scalar(stmt)

    if not entrada_existente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Entrada no encontrada"
        )

    if entrada_existente.estado != "pendiente":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Solo se pueden anular entradas pendientes"
        )

    try:
        entrada_existente.estado = "anulada"

        db.commit()
        db.refresh(entrada_existente)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno al anular la entrada"
        )

    return entrada_existente

@app.post(
    "/exits/{exit_id}/confirm/",
    response_model=schemas.ExitResponse,
    status_code=status.HTTP_200_OK
)
def exit_confirm(
    db: Annotated[Session, Depends(get_db)],
    exit_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.SalidaInventario).where(
        models.SalidaInventario.salidainv_id == exit_id
    )
    salida_existente = db.scalar(stmt)

    if not salida_existente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Salida no encontrada"
        )

    if salida_existente.estado != "pendiente":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La salida no está pendiente"
        )

    if not salida_existente.detalle_salida:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede confirmar una salida sin detalles"
        )

    try:
        # Primera fase: validar todos los productos
        productos = []
        cantidades_solicitadas = {}

        for detalle in salida_existente.detalle_salida:
            stmt = select(models.Producto).where(
                models.Producto.producto_id == detalle.producto_id
            )
            producto = db.scalar(stmt)

            if not producto:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Producto {detalle.producto_id} no encontrado"
                )

            if not producto.activo:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Producto {detalle.producto_id} no activo"
                )

            cantidad_total = cantidades_solicitadas.get(
                detalle.producto_id, 0
            ) + detalle.cantidad

            if producto.stock_actual < cantidad_total:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Stock insuficiente para el producto {detalle.producto_id}. Disponible: {producto.stock_actual}, solicitado: {cantidad_total}"
                )

            cantidades_solicitadas[detalle.producto_id] = cantidad_total
            productos.append((producto, detalle.cantidad))

        # Segunda fase: descontar stock
        for producto, cantidad in productos:
            producto.stock_actual -= cantidad

        # Completar salida
        salida_existente.estado = "completada"

        db.commit()
        db.refresh(salida_existente)

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno al confirmar la salida"
        )

    return salida_existente


@app.post(
    "/exits/{exit_id}/cancel/",
    response_model=schemas.ExitResponse,
    status_code=status.HTTP_200_OK
)
def exit_cancel(
    db: Annotated[Session, Depends(get_db)],
    exit_id: Annotated[int, Path(ge=1)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.SalidaInventario).where(
        models.SalidaInventario.salidainv_id == exit_id
    )

    salida_existente = db.scalar(stmt)

    if not salida_existente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Salida no encontrada"
        )

    if salida_existente.estado != "pendiente":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Solo se pueden anular salidas pendientes"
        )

    try:
        salida_existente.estado = "anulada"

        db.commit()
        db.refresh(salida_existente)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error interno al anular la salida"
        )

    return salida_existente

@app.post(
    "/adjustments/",
    response_model=schemas.AdjustmentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_adjustment(
    data: schemas.AdjustmentCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    producto = db.get(models.Producto, data.producto_id)

    if not producto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Producto no encontrado"
        )

    if not producto.activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede ajustar un producto inactivo"
        )

    stock_anterior = producto.stock_actual
    diferencia = data.stock_real - stock_anterior

    if diferencia == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El stock contado coincide con el stock actual"
        )

    ajuste = models.AjusteInventario(
        producto_id=data.producto_id,
        user_id=current_user.user_id,
        motivo=data.motivo,
        cantidad=diferencia
    )

    producto.stock_actual = data.stock_real

    try:
        db.add(ajuste)
        db.commit()
        db.refresh(ajuste)

        return ajuste

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al registrar el ajuste"
        )

@app.get(
    "/adjustments/",
    response_model = list[schemas.AdjustmentResponse],
    status_code = status.HTTP_200_OK
)
def get_adjustments(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = select(models.AjusteInventario)
    resultado = db.scalars(stmt).all()

    return resultado

@app.get(
    "/price-history/",
    response_model=list[schemas.PriceHistoryResponse],
    status_code=status.HTTP_200_OK
)
def get_price_history(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    stmt = (
        select(models.HistorialPrecio)
        .order_by(models.HistorialPrecio.fecha_cambio.desc())
    )

    resultado = db.scalars(stmt).all()

    return resultado

@app.get(
    "/price-history/{producto_id}/",
    response_model=list[schemas.PriceHistoryResponse],
    status_code=status.HTTP_200_OK
)
def get_product_price_history(
    producto_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    producto = db.get(models.Producto, producto_id)

    if not producto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Producto no encontrado"
        )

    stmt = (
        select(models.HistorialPrecio)
        .where(models.HistorialPrecio.producto_id == producto_id)
        .order_by(models.HistorialPrecio.fecha_cambio.desc())
    )

    resultado = db.scalars(stmt).all()

    return resultado

@app.get(
    "/dashboard/",
    response_model = schemas.Dashboard,
    status_code = status.HTTP_200_OK
)
def get_dashboard(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    p = models.Producto

    es_agotado = (p.stock_actual <= 0)
    es_stock_bajo = (p.stock_actual > 0) & (p.stock_actual <= p.stock_minimo)
    es_stock_sano = (p.stock_actual > p.stock_minimo)

    stmt = select(
        func.count(p.producto_id).label("total_productos"),
        func.sum(case((es_agotado, 1), else_ = 0)).label("agotados"),
        func.sum(case((es_stock_bajo, 1), else_ = 0)).label("stock_bajo"),
        func.sum(case((es_stock_sano, 1), else_ = 0)).label("stock_sano"),
        func.coalesce(
            func.sum(p.stock_actual * p.precio_compra),
            0,
        ).label("valor_inventario"),
        ).where(p.activo.is_(True))

    row = db.execute(stmt).one()
    valor = Decimal(str(row.valor_inventario or 0))

    return {
        "total_productos": row.total_productos,
        "stock_sano": row.stock_sano,
        "stock_bajo": row.stock_bajo,
        "agotados": row.agotados,
        "valor_inventario": round(valor, 2),
    }

@app.get(
    "/products/{product_id}/movements/",
    response_model=list[schemas.ProductMovements],
    status_code=status.HTTP_200_OK
)
def get_product_movements(
    product_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):

    producto = db.get(models.Producto, product_id)

    if not producto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Producto no encontrado"
        )
    
    entry = (
        select(models.DetalleEntrada, models.EntradaInventario)
        .join(
            models.EntradaInventario,
            models.DetalleEntrada.entradainv_id == models.EntradaInventario.entradainv_id
        )
        .where(
            models.DetalleEntrada.producto_id == product_id,
            models.EntradaInventario.estado == "confirmada"
        )
    )

    entradas = db.execute(entry).all()

    outs = (
        select(models.DetalleSalida, models.SalidaInventario)
        .join(
            models.SalidaInventario,
            models.DetalleSalida.salidainv_id == models.SalidaInventario.salidainv_id
        )
        .where(
            models.DetalleSalida.producto_id == product_id,
            models.SalidaInventario.estado == "completada"
        )
    )

    salidas = db.execute(outs).all()

    adjust = (
        select(models.AjusteInventario)
        .where(
            models.AjusteInventario.producto_id == product_id
        )
    )

    ajustes = db.scalars(adjust).all()
    movimientos = []

    for detalle, entrada in entradas:
        movimientos.append({
            "tipo": "entrada",
            "cantidad": detalle.cantidad,
            "fecha": entrada.fecha
        })

    for detalle, salida in salidas:
        movimientos.append({
            "tipo": "salida",
            "cantidad": -detalle.cantidad,
            "fecha": salida.fecha
        })

    for ajuste in ajustes:
        movimientos.append({
            "tipo": "ajuste",
            "cantidad": ajuste.cantidad,
            "fecha": ajuste.fecha
        })

    movimientos.sort(key=lambda x: x["fecha"], reverse=True)
    return movimientos

@app.get(
    "/movements/",
    response_model=list[schemas.Movements],
    status_code=status.HTTP_200_OK
)
def get_movements(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[models.Usuario, Depends(get_current_user)]
):
    entry = (
        select(models.DetalleEntrada, models.EntradaInventario, models.Producto)
        .join(
            models.EntradaInventario
        )
        .join(
            models.Producto
        )
        .where(
            models.EntradaInventario.estado == "confirmada",
        )
    )

    entradas = db.execute(entry).all()

    outs = (
        select(models.DetalleSalida, models.SalidaInventario, models.Producto)
        .join(
            models.SalidaInventario
        )
        .join(
            models.Producto
        )
        .where(
            models.SalidaInventario.estado == "completada"
        )
    )

    salidas = db.execute(outs).all()

    adjust = (
        select(models.AjusteInventario, models.Producto)
        .join(
            models.Producto
        )
    )

    ajustes = db.execute(adjust).all()
    movimientos = []

    for detalle, entrada, prod in entradas:
        movimientos.append({
            "tipo": "entrada",
            "cantidad": detalle.cantidad,
            "fecha": entrada.fecha,
            "producto": prod.nombre_producto
        })

    for detalle, salida, prod in salidas:
        movimientos.append({
            "tipo": "salida",
            "cantidad": -detalle.cantidad,
            "fecha": salida.fecha,
            "producto": prod.nombre_producto
        })

    for ajuste, prod in ajustes:
        movimientos.append({
            "tipo": "ajuste",
            "cantidad": ajuste.cantidad,
            "fecha": ajuste.fecha,
            "producto": prod.nombre_producto
        })

    movimientos.sort(key=lambda x: x["fecha"], reverse=True)
    return movimientos