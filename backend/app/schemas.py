from pydantic import BaseModel, ConfigDict, Field, field_validator, EmailStr
from datetime import datetime
from enum import Enum


# USUARIOS

class UserBase(BaseModel):
    nombre: str = Field(min_length=3, max_length=50)
    apellidos: str = Field(min_length=3, max_length=50)
    email: EmailStr

    @field_validator("nombre", "apellidos", mode="before")
    @classmethod
    def capitalize(cls, valor):
        if isinstance(valor, str):
            return valor.strip().capitalize()
        return valor


class UserCreate(UserBase):
    password: str = Field(min_length=6)


class UserUpdate(BaseModel):
    nombre: str | None = Field(min_length = 3, max_length = 50, default = None)
    apellidos: str | None = Field(min_length = 3, max_length = 50, default = None)
    email: EmailStr | None = None

    _clean_text = field_validator("nombre", "apellidos", mode="before")(
        UserBase.capitalize
    )

class UserResponse(UserBase):
    user_id: int
    rol: str
    activo: bool

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    email: str | None = None


# PROVEEDORES


class ProviderBase(BaseModel):
    razon_social: str = Field(min_length=4, max_length=50)
    rut: str = Field(min_length=10)
    email: EmailStr

    @field_validator("razon_social", mode="before")
    @classmethod
    def capitalize(cls, valor):
        if isinstance(valor, str):
            return valor.strip().capitalize()
        return valor


class ProviderCreate(ProviderBase):
    pass


class ProviderUpdate(ProviderBase):
    pass

class ProviderPatch(BaseModel):
    activo: bool
    
class ProviderResponse(ProviderBase):
    proveedor_id: int
    activo : bool

    model_config = ConfigDict(from_attributes=True)


# CATEGORÍAS


class CategoryBase(BaseModel):
    categoria_producto: str = Field(min_length=3, max_length=60)

    @field_validator("categoria_producto", mode="before")
    @classmethod
    def capitalize(cls, valor):
        if isinstance(valor, str):
            return valor.strip().capitalize()
        return valor

class CategoryUpdate(CategoryBase):
    pass

class CategoryPatch(BaseModel):
    activo: bool

class CategoryCreate(CategoryBase):
    pass


class CategoryResponse(CategoryBase):
    categoria_id: int
    activo: bool

    model_config = ConfigDict(from_attributes=True)


# PRODUCTOS


class ProductBase(BaseModel):
    nombre_producto: str = Field(min_length=3, max_length=60)
    categoria_id: int
    sku: str = Field(min_length=3, max_length=60)
    descripcion: str | None = Field(default = None, min_length=3, max_length=60)
    activo: bool = True
    precio_compra: float = Field(ge=0)
    precio_venta: float = Field(ge=0)


class ProductCreate(ProductBase):
    stock_minimo: int = Field(default=0, ge=0)


class ProductUpdate(BaseModel):
    nombre_producto: str | None = Field(default=None, min_length=3, max_length=60)
    categoria_id: int | None = None
    sku: str | None = Field(default = None, min_length=3, max_length=60)
    descripcion: str | None = Field(default=None, min_length=3, max_length=60)
    activo: bool | None = None
    precio_compra: float | None = Field(default=None, ge=0)
    precio_venta: float | None = Field(default=None, ge=0)
    stock_minimo: int | None = Field(default=None, ge=0)

class ProductPatch(BaseModel):
    activo: bool


class ProductResponse(ProductBase):
    producto_id: int
    stock_actual: int
    stock_minimo: int
    category: CategoryResponse

    model_config = ConfigDict(from_attributes=True)


# INVENTARIO ENTRADA


class EntradaInventario(str, Enum):
    PENDIENTE = "pendiente"
    CONFIRMADA = "confirmada"
    ANULADA = "anulada"

class EntryBase(BaseModel):
    proveedor_id: int
    descripcion: str | None = None
    tipo_documento: str | None = None
    numero_documento: str | None = None

class EntryCreate(EntryBase):
    detalle_entrada: list["EntryDetailCreate"]
    
class EntryPatch(BaseModel):
    proveedor_id: int | None = None
    descripcion: str | None = None
    tipo_documento: str | None = None
    numero_documento: str | None = None
    detalle_entrada: list["EntryDetailCreate"] | None = None
    
class EntryResponse(EntryBase):
    entradainv_id: int
    user_id: int
    estado: EntradaInventario
    fecha: datetime
    provider: ProviderResponse
    owner: UserResponse
    detalle_entrada: list["EntryDetailResponse"]

    model_config = ConfigDict(from_attributes = True)

class EntryDetailCreate(BaseModel):
    producto_id : int
    cantidad : int = Field(gt = 0)
    costo_unitario : float = Field(ge = 0)

class EntryDetailResponse(EntryDetailCreate):
    detalle_entrada_id : int
    productos : ProductResponse

    model_config = ConfigDict(from_attributes=True)


# INVENTARIO SALIDA


class SalidaInventario(str, Enum):
    BORRADOR = "borrador"
    PENDIENTE = "pendiente"
    APROBADA = "aprobada"
    EN_PREPARACION = "en_preparacion"
    COMPLETADA = "completada"
    ANULADA = "anulada"

class ExitBase(BaseModel):
    pass

class ExitCreate(ExitBase):
    detalle_salida : list["ExitDetailCreate"]

class ExitPatch(BaseModel):
    detalle_salida: list["ExitDetailCreate"] | None = None

class ExitResponse(ExitBase):
    salidainv_id: int
    user_id: int
    estado: SalidaInventario
    fecha: datetime
    owner: UserResponse
    detalle_salida: list["ExitDetailResponse"]

    model_config = ConfigDict(from_attributes = True)

class ExitDetailCreate(BaseModel):
    producto_id: int
    cantidad: int = Field(gt = 0)
    precio_unitario: float | None = Field(default = None, ge = 0)

class ExitDetailResponse(ExitDetailCreate):
    detalle_salida_id: int
    productos: ProductResponse

    model_config = ConfigDict(from_attributes=True)


# AJUSTES


class AdjustmentCreate(BaseModel):
    producto_id: int
    motivo: str = Field(min_length=3, max_length=100)
    stock_real: int = Field(ge=0)

class AdjustmentResponse(BaseModel):
    ajuste_id: int
    producto_id: int
    user_id: int
    motivo: str
    cantidad: int
    fecha: datetime
    owner: UserResponse
    ajust: ProductResponse

    model_config = ConfigDict(from_attributes=True)


# MOVIMIENTOS


class Movements(BaseModel):
    tipo: str
    cantidad: int
    fecha: datetime
    producto: str

class ProductMovements(BaseModel):
    tipo: str
    cantidad: int
    fecha: datetime


# HISTORIAL


class PriceHistoryResponse(BaseModel):
    historial_id : int
    producto_id : int
    user_id : int
    precio_compra_anterior: float | None
    precio_compra_nuevo: float | None
    precio_venta_anterior: float | None
    precio_venta_nuevo: float | None
    fecha_cambio : datetime

    product_history : ProductResponse
    owner : UserResponse

    model_config = ConfigDict(from_attributes=True)

# DASHBOARD

class Dashboard(BaseModel):
    total_productos: int
    stock_sano: int
    stock_bajo: int
    agotados: int
    valor_inventario: float

EntryPatch.model_rebuild()
ExitPatch.model_rebuild()
EntryResponse.model_rebuild()
ExitResponse.model_rebuild()