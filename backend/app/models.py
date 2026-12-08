from datetime import datetime
from database import Base
from sqlalchemy import Boolean, String, DateTime, ForeignKey, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship

class Usuario(Base):
    __tablename__ = "usuarios"

    user_id : Mapped[int] = mapped_column(primary_key = True, index = True) 
    nombre : Mapped[str] = mapped_column(String(40), nullable = False)
    apellidos : Mapped[str] = mapped_column(String(60), nullable = False)
    email : Mapped[str] = mapped_column(String(60), nullable = False)
    password_hash : Mapped[str] = mapped_column(String(255), nullable = False)
    rol : Mapped[str] = mapped_column(String(50), default = "operador", nullable = False)
    activo : Mapped[bool] = mapped_column(Boolean, default = True, nullable = False)

    entrada_inventario : Mapped[list["EntradaInventario"]] = relationship(back_populates = "owner")
    salida_inventario : Mapped[list["SalidaInventario"]] = relationship(back_populates = "owner")
    ajuste_inventario : Mapped[list["AjusteInventario"]] = relationship(back_populates = "owner")
    productos_historial : Mapped[list["HistorialPrecio"]] = relationship(back_populates = "owner")

class Proveedor(Base):
    __tablename__ = "proveedores"

    proveedor_id : Mapped[int] = mapped_column(primary_key = True, index = True)
    razon_social : Mapped[str] = mapped_column(String(60), nullable = False)
    rut : Mapped[str] = mapped_column(String(12), nullable = False)
    email : Mapped[str] = mapped_column(String(60), nullable = False)
    activo : Mapped[bool] = mapped_column(Boolean, default = True, nullable = False)

    entrada_inventario : Mapped[list["EntradaInventario"]] = relationship(back_populates = "provider")

class Categoria(Base):
    __tablename__ = "categorias"

    categoria_id : Mapped[int] = mapped_column(primary_key = True, index = True)
    categoria_producto : Mapped[str] = mapped_column(String(60), nullable = False)
    activo : Mapped[bool] = mapped_column(Boolean, default = True, nullable = False)

    productos : Mapped[list["Producto"]] = relationship(back_populates = "category")

class Producto(Base):
    __tablename__ = "productos"

    producto_id : Mapped[int] = mapped_column(primary_key = True, index = True)
    nombre_producto : Mapped[str] = mapped_column(String(60), nullable = False)
    categoria_id : Mapped[int] = mapped_column(ForeignKey("categorias.categoria_id"), nullable = False)
    sku : Mapped[str] = mapped_column(String(100), nullable = False)
    descripcion : Mapped[str | None] = mapped_column(String(100), nullable = True)
    activo : Mapped[bool] = mapped_column(Boolean, default = True, nullable = False)
    precio_compra : Mapped[float] = mapped_column(Numeric(10, 2), nullable = False)
    precio_venta : Mapped[float] = mapped_column(Numeric(10, 2), nullable = False)
    stock_minimo : Mapped[int] = mapped_column(nullable = False)
    stock_actual : Mapped[int] = mapped_column(nullable = False, default = 0)

    category : Mapped["Categoria"] = relationship(back_populates = "productos")
    ajuste_inventario : Mapped[list["AjusteInventario"]] = relationship(back_populates = "ajust")
    product_in : Mapped[list["DetalleEntrada"]] = relationship(back_populates = "productos")
    product_out : Mapped[list["DetalleSalida"]] = relationship(back_populates = "productos")
    productos_historial : Mapped[list["HistorialPrecio"]] = relationship(back_populates = "product_history")

class EntradaInventario(Base):
    __tablename__ = "entrada_inventario"

    entradainv_id : Mapped[int] = mapped_column(primary_key = True, index = True)
    proveedor_id : Mapped[int] = mapped_column(ForeignKey("proveedores.proveedor_id"), nullable = False)
    descripcion: Mapped[str | None] = mapped_column(String(100), nullable = True)
    user_id : Mapped[int] = mapped_column(ForeignKey("usuarios.user_id"), nullable = False)
    estado : Mapped[str] = mapped_column(String(30), default = "pendiente")
    fecha : Mapped[datetime] = mapped_column(DateTime, default = datetime.now, nullable = False)
    tipo_documento : Mapped[str | None] = mapped_column(String(60), nullable = True)
    numero_documento : Mapped[str | None] = mapped_column(String(60), nullable = True)

    provider : Mapped["Proveedor"] = relationship(back_populates = "entrada_inventario")
    owner : Mapped["Usuario"] = relationship(back_populates = "entrada_inventario")
    detalle_entrada: Mapped[list["DetalleEntrada"]] = relationship(
        back_populates="detail",
        cascade="all, delete-orphan"
    )

class DetalleEntrada(Base):
    __tablename__ = "detalle_entrada"

    detalle_entrada_id : Mapped[int] = mapped_column(primary_key = True, index = True)
    producto_id : Mapped[int] = mapped_column(ForeignKey("productos.producto_id"), nullable = False)
    entradainv_id : Mapped[int] = mapped_column(ForeignKey("entrada_inventario.entradainv_id"), nullable = False)
    cantidad : Mapped[int] = mapped_column(nullable = False)
    costo_unitario : Mapped[float] = mapped_column(Numeric(10, 2), nullable = False)

    productos : Mapped["Producto"] = relationship(back_populates = "product_in")
    detail : Mapped["EntradaInventario"] = relationship(back_populates = "detalle_entrada")

class SalidaInventario(Base):
    __tablename__ = "salida_inventario"

    salidainv_id : Mapped[int] = mapped_column(primary_key = True, index = True)
    user_id : Mapped[int] = mapped_column(ForeignKey("usuarios.user_id"), nullable = False)
    estado : Mapped[str] = mapped_column(String(30), default = "pendiente")
    fecha : Mapped[datetime] = mapped_column(DateTime, default = datetime.now, nullable = False)

    owner : Mapped["Usuario"] = relationship(back_populates = "salida_inventario")
    detalle_salida: Mapped[list["DetalleSalida"]] = relationship(
        back_populates="detail",
        cascade="all, delete-orphan"
    )

class DetalleSalida(Base):
    __tablename__ = "detalle_salida"

    detalle_salida_id : Mapped[int] = mapped_column(primary_key = True, index = True)
    producto_id : Mapped[int] = mapped_column(ForeignKey("productos.producto_id"), nullable = False)
    salidainv_id : Mapped[int] = mapped_column(ForeignKey("salida_inventario.salidainv_id"), nullable = False)
    cantidad : Mapped[int] = mapped_column(nullable = False)
    precio_unitario : Mapped[float] = mapped_column(Numeric(10, 2), nullable = False)

    productos : Mapped["Producto"] = relationship(back_populates = "product_out")
    detail : Mapped["SalidaInventario"] = relationship(back_populates = "detalle_salida")

class AjusteInventario(Base):
    __tablename__ = "ajuste_inventario"

    ajuste_id : Mapped[int] = mapped_column(primary_key = True, index = True)
    producto_id : Mapped[int] = mapped_column(ForeignKey("productos.producto_id"), nullable = False)
    user_id : Mapped[int] = mapped_column(ForeignKey("usuarios.user_id"), nullable = False)
    motivo : Mapped[str] = mapped_column(String(100), nullable = False)
    cantidad : Mapped[int] = mapped_column(nullable = False)
    fecha : Mapped[datetime] = mapped_column(DateTime, default = datetime.now, nullable = False)

    owner : Mapped["Usuario"] = relationship(back_populates = "ajuste_inventario")
    ajust : Mapped["Producto"] = relationship(back_populates = "ajuste_inventario")

class HistorialPrecio(Base):
    __tablename__ = "historial_precios"

    historial_id : Mapped[int] = mapped_column(primary_key = True, index = True)
    producto_id : Mapped[int] = mapped_column(ForeignKey("productos.producto_id"), nullable = False)
    precio_compra_anterior: Mapped[float | None] = mapped_column(Numeric(10, 2), nullable = True)
    precio_compra_nuevo: Mapped[float | None] = mapped_column(Numeric(10, 2), nullable = True)
    precio_venta_anterior: Mapped[float | None] = mapped_column(Numeric(10, 2), nullable = True)
    precio_venta_nuevo: Mapped[float | None] = mapped_column(Numeric(10, 2), nullable = True)
    fecha_cambio : Mapped[datetime] = mapped_column(DateTime, default = datetime.now, nullable = False)
    user_id : Mapped[int] = mapped_column(ForeignKey("usuarios.user_id"), nullable = False)

    product_history : Mapped["Producto"] = relationship(back_populates = "productos_historial")
    owner : Mapped["Usuario"] = relationship(back_populates = "productos_historial")