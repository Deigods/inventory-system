from contextlib import asynccontextmanager
from datetime import datetime
from typing import Annotated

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
from sqlalchemy import select
from sqlalchemy.orm import Session

@asynccontextmanager
async def lifespan(app : FastAPI):
    Base.metadata.create_all(bind = engine)
    yield

app = FastAPI(title = "Inventory proyect", lifespan = lifespan)

@app.post(
    "/users/",
    response_model = schemas.UserResponse,
    status_code = status.HTTP_201_CREATED
)
def create_user(
    user: schemas.UserCreate, db: Annotated[Session, Depends(get_db)]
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
    provider: schemas.ProviderCreate, db: Annotated[Session, Depends(get_db)]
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
    "/providers/list/",
    response_model = list[schemas.ProviderResponse],
    status_code = status.HTTP_200_OK
)
def list_providers(
    db: Annotated[Session, Depends(get_db)]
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
    provider_id: Annotated[int, Path(ge=1)]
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
    provider_id: Annotated[int, Path(ge=1)]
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
    provider_id: Annotated[int, Path(ge=1)]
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