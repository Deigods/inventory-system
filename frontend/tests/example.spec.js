// @ts-check
import { test, expect } from '@playwright/test';

test('la aplicación de inventario carga correctamente', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL('http://localhost:5173/');
});

test('inicio de sesión', async ({page}) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Correo electrónico' }).fill('correo@prueba.cl');
  await page.getByLabel('Contraseña').fill('Contraseña123');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dashboard', level: 1 })
  ).toBeVisible();

  await expect(page).toHaveURL('http://localhost:5173/');
})

test('inicio de sesión fallido', async ({page}) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Correo electrónico' }).fill('correofalso@prueba.cl');
  await page.getByLabel('Contraseña').fill('Contraseña123_mala');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  
  await expect(
    page.getByText('Credenciales incorrectas')
  ).toBeVisible();

  await expect(
    page.getByRole('heading', { name: 'Dashboard', level: 1 })
  ).not.toBeVisible();

  await expect(page).toHaveURL('http://localhost:5173/');
})


test('E2E completo: ciclo de inventario', async ({ page }) => {
  const sufijo = Date.now();

  const categoria = `Categoria E2E ${sufijo}`;
  const proveedor = `Proveedor E2E ${sufijo}`;
  const producto = `Producto E2E ${sufijo}`;
  const sku = `PW-${sufijo}`;
  const rut = `${sufijo.toString().slice(-8)}-K`;
  const email = `proveedor${sufijo}@prueba.cl`;

  // Ayudante para seleccionar opciones por su texto
  async function seleccionarOpcion(select, texto) {
    const opcion = select.locator('option').filter({ hasText: texto });
    const valor = await opcion.getAttribute('value');
    await select.selectOption(valor);
  }

  // 1. LOGIN
  await page.goto('/');

  await page.getByRole('textbox', { name: 'Correo electrónico' }).fill('correo@prueba.cl');
  await page.getByLabel('Contraseña').fill('Contraseña123');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();

  await expect(
    page.getByRole('heading', { name: 'Dashboard', level: 1 })
  ).toBeVisible();

  // 2. CREAR CATEGORÍA
  await page.goto('/categories/create');

  await page.locator('#input_categoria').fill(categoria);
  await page.getByRole('button', { name: 'Crear categoría' }).click();

  await expect(
    page.getByText('Categoría creada correctamente!')
  ).toBeVisible();

  // 3. CREAR PROVEEDOR
  await page.goto('/providers/create');

  await page.getByLabel('Razón social').fill(proveedor);
  await page.getByLabel('RUT').fill(rut);
  await page.getByLabel('Email').fill(email);

  await page.getByRole('button', { name: 'Registrar proveedor' }).click();

  await expect(
    page.getByText('Proveedor registrado correctamente.')
  ).toBeVisible();

  // 4. CREAR PRODUCTO
  await page.goto('/products/create');

  await page.locator('input[type="text"]').nth(0).fill(producto);

  await seleccionarOpcion(
    page.locator('select').nth(0),
    categoria
  );

  await page.locator('input[type="text"]').nth(1).fill(sku);
  await page.locator('input[type="text"]').nth(2).fill('Producto creado mediante E2E');

  await page.locator('input[type="number"]').nth(0).fill('1000');
  await page.locator('input[type="number"]').nth(1).fill('1500');
  await page.locator('input[type="number"]').nth(2).fill('2');

  await page.getByRole('button', { name: 'Crear producto' }).click();

  await expect(
    page.getByText('¡Producto creado correctamente!')
  ).toBeVisible();

  // 5. REGISTRAR ENTRADA DE 10 UNIDADES
  await page.goto('/entries/create');

  await seleccionarOpcion(
    page.locator('select').nth(0),
    proveedor
  );

  await page.locator('input[type="text"]').nth(0).fill('Entrada de prueba E2E');
  await page.locator('input[type="text"]').nth(1).fill('Factura');
  await page.locator('input[type="text"]').nth(2).fill(`FAC-${sufijo}`);

  await seleccionarOpcion(
    page.locator('select').nth(1),
    producto
  );

  await page.locator('input[type="number"]').nth(0).fill('10');
  await page.locator('input[type="number"]').nth(1).fill('1000');

  await page.getByRole('button', { name: 'Agregar producto' }).click();
  await page.getByRole('button', { name: 'Registrar entrada' }).click();

  await expect(
    page.getByText('Entrada registrada correctamente')
  ).toBeVisible();

  // 6. CONFIRMAR ENTRADA
  await page.goto('/entries');

  const filaEntrada = page.getByRole('row').filter({
    hasText: `FAC-${sufijo}`
  });

  page.once('dialog', dialog => dialog.accept());

  await filaEntrada.getByRole('button', { name: 'Confirmar' }).click();

  await expect(filaEntrada).toContainText('confirmada');

  // Comprobar stock = 10
  await page.goto('/products');

  let filaProducto = page.getByRole('row').filter({
    hasText: producto
  });

  await expect(filaProducto.locator('td').nth(3)).toHaveText('10');

  // 7. REGISTRAR SALIDA DE 3 UNIDADES
  await page.goto('/exits/create');

  await seleccionarOpcion(
    page.locator('select').nth(0),
    producto
  );

  await page.locator('input').fill('3');

  await page.getByRole('button', { name: 'Agregar producto' }).click();
  await page.getByRole('button', { name: 'Registrar salida' }).click();

  await expect(
    page.getByText('Salida registrada correctamente')
  ).toBeVisible();

  // 8. CONFIRMAR SALIDA
  await page.goto('/exits');

  const filaSalida = page.getByRole('row').filter({
    hasText: producto
  });

  page.once('dialog', dialog => dialog.accept());

  await filaSalida.getByRole('button', { name: 'Confirmar' }).click();

  await expect(filaSalida).toContainText('completada');

  // Comprobar stock final = 7
  await page.goto('/products');

  filaProducto = page.getByRole('row').filter({
    hasText: producto
  });

  await expect(filaProducto.locator('td').nth(3)).toHaveText('7');

  // 9. COMPROBAR HISTORIAL GENERAL
  await page.goto('/movements');

  await expect(
    page.getByRole('heading', {
      name: 'Historial general del inventario'
    })
  ).toBeVisible();

  const movimientosProducto = page.getByRole('row').filter({
    hasText: producto
  });

  await expect(movimientosProducto.filter({ hasText: '+10' })).toBeVisible();
  await expect(movimientosProducto.filter({ hasText: '-3' })).toBeVisible();

  // 10. COMPROBAR DASHBOARD
  await page.goto('/');

  await expect(
    page.getByRole('heading', { name: 'Dashboard', level: 1 })
  ).toBeVisible();
});
