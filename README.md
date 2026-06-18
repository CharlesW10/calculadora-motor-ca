# Calculadora de Motor CA

Calculadora HTML para consulta, preenchimento e diagnostico basico de motores CA diretamente no navegador.

Site publico:

https://charlesw10.github.io/calculadora-motor-ca/

## Como usar

1. Abra o site no navegador.
2. Consulte a biblioteca de motores ou use os filtros da consulta rapida.
3. Selecione um motor e preencha os dados nominais da calculadora.
4. Informe as medicoes de campo, como RPM, corrente, tensao, temperatura e vibracao.
5. Clique em **Calcular** para obter velocidade sincrona, escorregamento, frequencia do rotor, potencia, torque, carga percentual e diagnostico.

## Funcionamento local

Este projeto e estatico. Para usar localmente, basta abrir o `index.html` no navegador.

Tambem e possivel iniciar um servidor local:

```bash
python3 -m http.server 8000
```

Depois acesse:

```text
http://127.0.0.1:8000/
```

## Dados e privacidade

- A calculadora roda 100% no navegador.
- Nao possui backend.
- Nao possui banco de dados remoto.
- Nao coleta dados.
- Nao envia medicoes ou cadastro de motores para servidores.
- Edicoes na biblioteca ficam salvas somente no `localStorage` do navegador do usuario.
- Use **Exportar JSON** para criar backup da biblioteca editada.
- Use **Importar JSON** para restaurar ou migrar uma biblioteca salva.

## Desenvolvimento

Validacao automatizada local:

```bash
npm install
npm test
```

O teste usa Playwright para abrir a pagina, executar um calculo real, validar exportacao/importacao JSON e verificar se a aplicacao resiste a dados invalidos no `localStorage`.

