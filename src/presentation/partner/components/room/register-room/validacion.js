export const numeroValido = valor => /^[0-9]+$/.test(valor) && +valor > 0 && +valor <= 2147483647;
export const precioValido = valor => /^[0-9]{1,8}([.,][0-9]{1,2})?$/.test(valor) && Number(valor.replace(',', '.')) > 0;
