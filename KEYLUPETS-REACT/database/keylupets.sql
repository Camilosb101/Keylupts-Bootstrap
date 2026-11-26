DROP SCHEMA IF EXISTS keylupets;
CREATE SCHEMA keylupets;
USE keylupets;

-- 1. Tablas independientes (padres)
CREATE TABLE IF NOT EXISTS categoria (
    idcategoria INT NOT NULL,
    nombre_categoria VARCHAR(45),
    PRIMARY KEY (idcategoria)
);

CREATE TABLE IF NOT EXISTS rol (
    id_rol INT UNSIGNED AUTO_INCREMENT NOT NULL,
    nombre_rol VARCHAR(45) NOT NULL,
    col VARCHAR(45) NOT NULL,
    PRIMARY KEY (id_rol)
);

CREATE TABLE IF NOT EXISTS metodo_de_pago (
    idmetodo_de_pago INT AUTO_INCREMENT NOT NULL,
    nombremetodo VARCHAR(45) NOT NULL,
    descripcion VARCHAR(45),
    PRIMARY KEY (idmetodo_de_pago)
);

CREATE TABLE IF NOT EXISTS provedor (
    idprovedor INT AUTO_INCREMENT NOT NULL,
    nombre VARCHAR(45) NOT NULL,
    telefono VARCHAR(45),
    correo VARCHAR(100),
    fecha DATETIME,
    direccion VARCHAR(45),
    PRIMARY KEY (idprovedor)
);



-- sdadadadadadad
-- 2. Tablas con llaves foráneas
CREATE TABLE IF NOT EXISTS usuario (
    id_usuario INT UNSIGNED AUTO_INCREMENT NOT NULL,
    nombre VARCHAR(45) NOT NULL,
    correo VARCHAR(100) NOT NULL UNIQUE,
    contrasena VARCHAR(255) NOT NULL,
    telefono VARCHAR(45),
    direccion VARCHAR(45),
    _id_rol INT UNSIGNED NOT NULL,
    PRIMARY KEY (id_usuario),
    FOREIGN KEY (_id_rol) REFERENCES rol(id_rol)
);

CREATE TABLE IF NOT EXISTS producto (
    idproducto INT AUTO_INCREMENT NOT NULL,
    precioventa DECIMAL(10,2) NOT NULL,
    nombre VARCHAR(45) NOT NULL,
    categoria_idcategoria INT NOT NULL,
    PRIMARY KEY (idproducto),
    FOREIGN KEY (categoria_idcategoria) REFERENCES categoria(idcategoria)
);

CREATE TABLE IF NOT EXISTS provedor_has_producto (
    provedor_idprovedor INT NOT NULL,
    producto_idproducto INT NOT NULL,
    PRIMARY KEY (provedor_idprovedor, producto_idproducto),
    FOREIGN KEY (provedor_idprovedor) REFERENCES provedor(idprovedor),
    FOREIGN KEY (producto_idproducto) REFERENCES producto(idproducto)
);

CREATE TABLE IF NOT EXISTS inventario (
    idmovimiento_inventario INT AUTO_INCREMENT NOT NULL,
    observacion VARCHAR(45),
    cantidad INT NOT NULL,
    tipo_movimiento VARCHAR(45) NOT NULL,
    fecha DATETIME NOT NULL,
    estado VARCHAR(45) NOT NULL,
    producto_idproducto INT NOT NULL,
    stock_mas VARCHAR(45) NOT NULL,
    stock_menos VARCHAR(45) NOT NULL,
    PRIMARY KEY (idmovimiento_inventario),
    FOREIGN KEY (producto_idproducto) REFERENCES producto(idproducto)
);

CREATE TABLE IF NOT EXISTS pedido (
    idpedido INT AUTO_INCREMENT NOT NULL,
    fecha DATETIME NOT NULL,
    estado VARCHAR(45) NOT NULL,
    total VARCHAR(45),
    usuario_id_usuario INT UNSIGNED NOT NULL,
    PRIMARY KEY (idpedido),
    FOREIGN KEY (usuario_id_usuario) REFERENCES usuario(id_usuario)
);

CREATE TABLE IF NOT EXISTS detalle_pedido (
    iddetalle_pedido INT AUTO_INCREMENT NOT NULL,
    cantidad VARCHAR(45) NOT NULL,
    preciounitario DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    pedido_idpedido INT NOT NULL,
    producto_idproducto INT NOT NULL,
    PRIMARY KEY (iddetalle_pedido),
    FOREIGN KEY (pedido_idpedido) REFERENCES pedido(idpedido),
    FOREIGN KEY (producto_idproducto) REFERENCES producto(idproducto)
);

CREATE TABLE IF NOT EXISTS venta (
    idventa INT AUTO_INCREMENT NOT NULL,
    idpedido INT,
    fecha DATETIME NOT NULL,
    metodo_de_pago_idmetodo_de_pago INT NOT NULL,
    pedido_idpedido INT NOT NULL,
    PRIMARY KEY (idventa),
    FOREIGN KEY (metodo_de_pago_idmetodo_de_pago) REFERENCES metodo_de_pago(idmetodo_de_pago),
    FOREIGN KEY (pedido_idpedido) REFERENCES pedido(idpedido)
);

-- 3. Inserts en orden jerárquico (padres primero, hijos después)
INSERT INTO categoria (idcategoria, nombre_categoria) VALUES 
(1, 'Alimento para Perros'),
(2, 'Alimento para Gatos'),
(3, 'Arenas Sanitarias'),
(4, 'Accesorios y Juguetes Caninos'),
(5, 'Accesorios y Juguetes Felinos'),
(6, 'Snacks y Premios'),
(7, 'Aseo');

INSERT INTO rol (id_rol, nombre_rol, col) VALUES 
(1, 'Administrador', 'Activo'),
(2, 'Cliente', 'Activo'),
(3, 'Empleado', 'Activo');

INSERT INTO metodo_de_pago (idmetodo_de_pago, nombremetodo, descripcion) VALUES 
(1, 'Nequi', 'Transferencia directa'),
(2, 'Efectivo', 'Pago contra entrega');

INSERT INTO provedor (idprovedor, nombre, telefono, correo, fecha, direccion) VALUES 
(1, 'Distribuidora Purina', '3001112233', 'ventas@purina.com', NOW(), 'Calle 13 Bogota'),
(2, 'Accesorios Peludos', '3109998877', 'contacto@peludos.com', NOW(), 'Zona Industrial Soacha');

INSERT INTO usuario (id_usuario, nombre, correo, contrasena, telefono, direccion, _id_rol) VALUES 
(1, 'Dilan Pineda', 'admin@keylupets.com', 'Admin123!', '3200000000', 'Centro Soacha', 1),
(2, 'Jhon Becerra', 'cliente@gmail.com', 'Cliente123!', '3110000000', 'Ciudad Verde', 2),
(3, 'Dayana Rodriguez', 'empleado@keylupets.com', 'Ventas123!', '3150000000', 'Local Soacha', 3);

INSERT INTO producto (idproducto, precioventa, nombre, categoria_idcategoria) VALUES 
(1, 115000.00, 'Chunky Adulto Pollo 18kg', 1),
(2, 65000.00, 'Dog Chow Cachorros 8kg', 1),
(3, 89000.00, 'Nutrecan Adulto Carne 15kg', 1),
(4, 55000.00, 'Mirringo Adulto 8kg', 2),
(5, 22000.00, 'Cat Chow Gatitos 1.5kg', 2),
(6, 18000.00, 'Arena Sanitaria Freemiau 4.5kg', 3),
(7, 45000.00, 'Arena Aglomerante Canada 10kg', 3),
(8, 15000.00, 'Collar de Ahogo Metalico', 4),
(9, 35000.00, 'Pelota de Caucho Kong Original', 4),
(10, 25000.00, 'Correa Reflectiva para Perro', 4),
(11, 28000.00, 'Rascador de Carton con Catnip', 5),
(12, 12000.00, 'Varita Interactiva con Plumas', 5),
(13, 10000.00, 'Galletas Dogourmet 500g', 6),
(14, 8500.00, 'Snack Felix Party Mix Gatos', 6),
(15, 16000.00, 'Shampoo CanAmor Pelo Blanco', 7);

INSERT INTO provedor_has_producto (provedor_idprovedor, producto_idproducto) VALUES 
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5),
(2, 8), (2, 9), (2, 10), (2, 11), (2, 12);

INSERT INTO inventario (observacion, cantidad, tipo_movimiento, fecha, estado, producto_idproducto, stock_mas, stock_menos) VALUES 
('Ingreso lote inicial', 20, 'Entrada', NOW(), 'Completado', 1, '20', '0'),
('Ingreso lote inicial', 15, 'Entrada', NOW(), 'Completado', 4, '15', '0'),
('Ingreso lote inicial', 30, 'Entrada', NOW(), 'Completado', 8, '30', '0');

INSERT INTO pedido (fecha, estado, total, usuario_id_usuario) VALUES 
(NOW(), 'Procesado', '130000', 2);

INSERT INTO detalle_pedido (cantidad, preciounitario, subtotal, pedido_idpedido, producto_idproducto) VALUES 
('1', 115000.00, 115000.00, 1, 1),
('1', 15000.00, 15000.00, 1, 8);

INSERT INTO venta (idpedido, fecha, metodo_de_pago_idmetodo_de_pago, pedido_idpedido) VALUES 
(1, NOW(), 2, 1);