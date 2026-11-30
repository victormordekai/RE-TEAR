/*!
 * RETEAR · abertura "Tecelagem" V001 (teste)
 *
 * O urdume azul desce sobre a tela, os fios da trama entram pela direita e
 * passam por cima e por baixo como num tafetá, fazem a volta na ourela (os U
 * da esquerda) e se encontram no conector do meio. A câmera se afasta, o
 * logo assenta no tamanho do hero e a cortina sobe em curva levando o logo.
 *
 * Geometria medida do logo oficial (assets/logo/logo-corpo.png, 1500 × 1500):
 * as coordenadas abaixo estão nesse espaço.
 *
 * Teste sem mexer na home:  /?abertura          (tema padrão: claro)
 *                           /?abertura=claro | verde | preto
 *                           /?abertura&movimento=reduzido
 * Para ligar para todos:    CONFIG.ativa = true
 */
(function () {
  'use strict';

  var CONFIG = {
    ativa: true,               // true: toca para todos; false: só com ?abertura na URL
    umaVezPorSessao: false,    // false: toca a cada carregamento do index (decisão da Diretoria em 30/11)
    tema: 'claro',             // claro | verde | preto (escolha da Diretoria em 30/11: claro)
    duracaoMs: 2500,           // de 2.000 a 5.500; toda a linha do tempo é reescalada (Diretoria em 30/11: mais rápido)
    escalaFinal: 1.1,          // tamanho final = largura do logo do hero × escalaFinal
    botaoPular: false,         // sem botão visível; Esc e toque na tela continuam encerrando
    pularComToque: true,
    limiteMs: 8000             // trava de segurança
  };

  var TEMAS = {
    verde: {
      fundo: '#1f6154', grade: 'rgba(255,255,255,.05)', orbe: 0.35, pular: 'rgba(255,255,255,.8)',
      barra: '#2d3468',
      tramaA: ['#ffffff', '#f2f6f4'], tramaB: ['#a9b8b6', '#93a7a5'],
      nomeVarredura: ['#8f99e0', '#d5dfdd', '#7fd6b8'], nomeFinal: ['#ffffff', '#ffffff']
    },
    claro: {
      fundo: '#f6f6f4', grade: 'rgba(0,0,0,.045)', orbe: 1, pular: 'rgba(0,0,0,.6)',
      barra: '#2d3468',
      tramaA: ['#83b4bb', '#1f6154'], tramaB: ['#9aa9a9', '#687d7d'],
      nomeVarredura: ['#2d3468', '#687d7d', '#1f6154'], nomeFinal: ['#2d3468', '#1f6154']
    },
    preto: {
      fundo: '#060606', grade: 'rgba(255,255,255,.04)', orbe: 0.55, pular: 'rgba(255,255,255,.8)',
      barra: '#2d3468',
      tramaA: ['#ffffff', '#1f6154'], tramaB: ['#a9b8b6', '#687d7d'],
      nomeVarredura: ['#8f99e0', '#d5dfdd', '#7fd6b8'], nomeFinal: ['#2d3468', '#1f6154']
    }
  };

  /* ---------- ativação ---------- */
  var url = new URLSearchParams(location.search);
  var porUrl = url.has('abertura');
  if (!CONFIG.ativa && !porUrl) return;
  try {
    if (!porUrl && CONFIG.umaVezPorSessao && sessionStorage.getItem('retear:abertura')) return;
  } catch (e) { /* armazenamento indisponível: segue */ }
  if (document.querySelector('.retear-intro')) return;

  var tema = TEMAS[url.get('abertura')] || TEMAS[CONFIG.tema];
  var reduzido = url.get('movimento') === 'reduzido' ||
    (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var DUR = Math.min(5500, Math.max(2000, CONFIG.duracaoMs));
  var K = DUR / 3800;

  /* linha do tempo na base de 3.800 ms */
  var T = {
    fundo: [0, 250], barras: [80, 1050], trama: [700, 2300], zoom: [1850, 2800],
    cor: [2250, 2700], conexao: [2300, 2750], nome: [2550, 3100], cortina: [3250, 3800]
  };
  Object.keys(T).forEach(function (k) { T[k] = [T[k][0] * K, T[k][1] * K]; });

  /* ---------- geometria do logo ---------- */
  var BARRAS = [486, 654, 826, 987];      // centros x
  var BARRA_Y = [255, 1214];              // extremos (pontas arredondadas)
  var LINHAS = [515, 671, 825, 983];      // centros y
  var W_BARRA = 66, W_FIO = 50, W_RAMO = 40, CONT = 4, FOLGA = 25;
  var CONECTORES = [[1317, 477, 45.3, 33.4], [1322, 716, 41, 31], [1330, 981, 43.5, 32]];
  var FIOS = {
    A1: 'M1285 509 C1252 528 1236 560 1190 562 C1140 564 1140 515 1060 515 L327 515 A78 78 0 0 0 327 671 L486 671',
    A2: 'M486 671 L1060 671 C1140 671 1140 717 1185 717 L1281 717',
    B1: 'M1299 950 C1268 925 1240 893 1195 893 C1150 893 1120 983 1060 983 L486 983',
    B2: 'M486 983 L327 983 A79 79 0 0 1 327 825 L1060 825 C1140 825 1140 717 1185 717 L1281 717'
  };
  var NOME = { x: 120, y: 1412, w: 1322, h: 220, corte: 0.3116 };
  // contornos do nome RETEAR, vetorizados do logo oficial (mesmos de assets/logo/RETEAR_logo.svg)
  var NOME_D = 'M321.63 1631.74 L274.39 1631.73 L270.23 1631.26 L267.69 1630.19 L261.65 1622.32 L260.58 1619.42 L256.77 1614.35 L255.39 1611.53 L251.24 1606.75 L250.27 1603.86 L245.97 1598.48 L245.20 1595.89 L240.91 1591.19 L240.07 1588.29 L235.70 1582.86 L234.66 1579.96 L232.94 1578.37 L227.03 1569.47 L225.17 1567.66 L223.99 1564.76 L219.91 1559.41 L219.09 1556.80 L215.87 1552.82 L213.76 1551.07 L212.31 1550.78 L200.00 1551.35 L172.49 1550.68 L171.08 1551.01 L170.36 1551.73 L169.93 1555.35 L170.13 1628.83 L169.95 1629.92 L168.87 1631.22 L167.78 1631.74 L160.18 1631.39 L122.71 1631.73 L120.91 1630.28 L120.05 1628.83 L120.52 1617.61 L120.09 1613.99 L120.42 1577.43 L120.02 1442.41 L120.49 1418.52 L120.16 1414.90 L121.45 1412.93 L122.90 1412.09 L130.14 1412.64 L237.29 1412.44 L251.04 1413.04 L255.02 1414.90 L264.07 1415.38 L268.42 1417.38 L272.76 1418.02 L274.93 1419.90 L278.19 1420.67 L280.36 1422.62 L283.26 1423.40 L288.64 1427.57 L291.52 1428.65 L294.48 1431.42 L299.47 1436.98 L300.98 1439.87 L305.07 1444.94 L305.94 1447.84 L307.63 1449.65 L308.59 1453.27 L310.26 1455.80 L311.00 1460.87 L312.80 1464.85 L313.84 1481.50 L312.92 1500.33 L311.13 1504.31 L310.30 1509.01 L308.60 1512.16 L307.64 1516.25 L302.08 1525.49 L296.65 1531.65 L290.50 1536.87 L282.90 1542.10 L279.64 1543.20 L277.32 1544.85 L267.55 1547.75 L266.50 1549.20 L266.97 1550.24 L268.75 1551.73 L269.68 1554.63 L273.90 1559.33 L277.11 1565.15 L281.40 1570.19 L282.54 1572.81 L286.70 1577.43 L287.88 1580.69 L291.99 1585.39 L295.22 1591.19 L297.02 1593.00 L300.63 1599.15 L302.44 1600.86 L306.06 1606.87 L310.05 1611.51 L311.31 1614.35 L315.48 1619.16 L316.63 1621.96 L319.10 1625.43 L322.68 1629.20 L322.88 1630.28 L321.63 1631.74 Z M499.01 1631.73 L358.37 1631.73 L352.40 1631.57 L350.05 1630.28 L349.62 1628.83 L349.63 1414.90 L350.59 1412.91 L352.04 1412.31 L505.16 1412.81 L513.85 1412.47 L515.66 1412.88 L517.03 1413.81 L517.40 1414.90 L517.35 1448.92 L516.77 1450.73 L515.66 1451.44 L401.27 1451.50 L399.33 1452.18 L398.66 1453.99 L399.12 1472.45 L398.83 1498.52 L399.13 1499.96 L399.82 1500.71 L503.35 1500.94 L505.52 1501.81 L505.95 1503.58 L505.94 1535.44 L505.52 1538.19 L504.44 1539.43 L501.90 1539.82 L400.91 1539.47 L399.46 1540.34 L398.97 1542.32 L398.87 1589.38 L399.22 1591.19 L400.18 1592.16 L516.74 1592.14 L519.28 1592.97 L520.44 1596.25 L519.98 1621.96 L520.29 1629.92 L518.55 1631.16 L516.38 1631.64 L499.01 1631.73 Z M235.87 1516.25 L238.37 1515.84 L241.99 1514.39 L246.37 1513.72 L251.87 1509.38 L253.95 1508.29 L257.88 1505.03 L263.41 1495.62 L264.15 1485.12 L263.64 1474.26 L260.53 1465.94 L255.75 1459.91 L252.85 1457.26 L250.06 1456.16 L248.15 1454.69 L244.16 1453.75 L240.91 1452.03 L238.73 1451.68 L172.13 1451.47 L170.32 1452.09 L169.77 1453.99 L169.91 1512.27 L170.75 1515.53 L172.13 1516.06 L182.26 1515.29 L230.41 1515.57 L235.87 1516.25 Z M944.98 1631.74 L779.19 1631.73 L777.33 1630.64 L776.72 1629.20 L776.66 1414.90 L777.74 1412.73 L779.19 1412.09 L786.07 1412.55 L875.48 1412.62 L930.87 1412.56 L941.36 1412.02 L943.17 1413.42 L943.61 1414.90 L943.55 1448.92 L943.17 1450.53 L942.09 1451.40 L828.42 1451.47 L825.94 1452.18 L825.14 1453.99 L825.80 1461.59 L825.55 1493.81 L824.43 1499.24 L825.40 1500.69 L828.06 1501.05 L933.40 1501.01 L935.21 1501.62 L935.73 1503.22 L934.97 1511.91 L935.44 1536.16 L934.85 1538.49 L933.40 1539.60 L931.23 1539.95 L828.06 1539.63 L825.53 1540.41 L824.86 1541.96 L825.45 1544.85 L825.70 1566.93 L825.71 1586.48 L825.25 1590.46 L826.25 1591.87 L828.42 1592.38 L945.35 1592.08 L946.68 1593.36 L947.19 1595.89 L946.71 1624.49 L947.25 1629.20 L946.79 1630.31 L944.98 1631.74 Z M1212.13 1631.74 L1171.23 1631.75 L1163.99 1631.29 L1162.63 1629.92 L1161.93 1627.39 L1160.19 1625.21 L1159.49 1621.59 L1157.80 1619.06 L1156.50 1615.08 L1154.97 1612.91 L1154.22 1609.07 L1152.38 1606.75 L1151.59 1602.77 L1149.87 1600.03 L1148.91 1596.25 L1147.23 1593.36 L1146.33 1589.38 L1144.62 1586.48 L1143.92 1582.50 L1141.88 1579.96 L1139.37 1579.17 L1038.38 1579.38 L1035.06 1582.86 L1034.41 1586.12 L1032.50 1589.01 L1031.73 1593.36 L1029.88 1595.53 L1029.26 1598.79 L1027.23 1601.32 L1026.43 1605.65 L1024.62 1608.31 L1023.93 1611.82 L1022.09 1614.59 L1021.57 1617.25 L1019.62 1620.51 L1018.72 1624.13 L1016.91 1626.66 L1016.31 1629.92 L1015.21 1631.04 L1013.04 1631.74 L979.73 1631.39 L966.34 1631.75 L964.55 1630.28 L964.54 1627.75 L966.73 1624.85 L967.43 1622.14 L969.24 1619.71 L969.96 1616.73 L971.84 1614.35 L972.41 1611.46 L974.35 1608.56 L975.35 1604.58 L977.19 1601.68 L977.72 1598.79 L979.73 1596.06 L980.46 1592.73 L982.07 1590.46 L983.14 1587.20 L984.65 1585.03 L985.80 1580.69 L987.65 1578.15 L988.20 1574.90 L989.94 1572.73 L990.75 1569.47 L992.61 1566.57 L993.49 1562.38 L995.41 1560.06 L996.04 1556.80 L997.77 1554.63 L998.68 1551.01 L1000.46 1548.47 L1001.27 1544.13 L1003.14 1541.96 L1003.96 1538.34 L1005.67 1536.16 L1006.27 1533.27 L1008.25 1530.01 L1009.18 1526.39 L1011.07 1523.49 L1011.52 1520.60 L1013.50 1518.06 L1014.16 1514.81 L1016.06 1511.91 L1017.02 1507.80 L1018.84 1505.39 L1019.44 1502.14 L1021.36 1499.90 L1022.11 1496.34 L1023.68 1494.17 L1024.98 1490.28 L1026.53 1488.02 L1027.43 1484.04 L1029.23 1481.86 L1029.91 1478.61 L1031.83 1476.07 L1032.59 1471.68 L1034.38 1468.83 L1035.23 1465.58 L1036.97 1463.40 L1037.67 1460.15 L1039.46 1457.60 L1040.52 1453.27 L1042.33 1450.73 L1042.92 1447.84 L1044.83 1444.94 L1045.43 1442.05 L1047.27 1439.51 L1048.26 1435.53 L1050.26 1432.27 L1050.69 1429.21 L1052.50 1426.85 L1053.39 1423.58 L1055.09 1421.41 L1056.26 1416.71 L1059.73 1412.63 L1062.99 1412.13 L1115.12 1412.58 L1119.46 1413.13 L1122.87 1415.98 L1123.64 1419.24 L1125.57 1422.14 L1126.26 1425.76 L1128.68 1432.27 L1130.69 1435.24 L1131.63 1439.15 L1133.48 1442.05 L1134.16 1444.94 L1136.04 1447.48 L1136.79 1450.37 L1138.55 1452.54 L1139.33 1456.16 L1141.08 1458.34 L1141.91 1462.33 L1143.72 1465.23 L1144.64 1468.83 L1146.39 1471.00 L1147.13 1474.99 L1149.12 1478.24 L1149.70 1481.14 L1151.68 1483.97 L1152.40 1487.29 L1154.22 1489.40 L1154.87 1492.72 L1156.66 1495.26 L1157.74 1499.60 L1159.51 1501.77 L1160.18 1505.03 L1162.04 1507.57 L1162.54 1510.31 L1164.51 1513.72 L1165.44 1517.66 L1167.33 1520.24 L1167.83 1523.49 L1169.72 1526.03 L1170.57 1529.29 L1172.27 1531.82 L1173.16 1536.16 L1175.08 1538.70 L1175.74 1541.96 L1177.51 1544.49 L1178.50 1548.47 L1180.21 1551.01 L1181.01 1554.26 L1182.97 1556.80 L1183.46 1560.06 L1185.45 1562.95 L1186.27 1566.93 L1188.19 1569.83 L1188.84 1572.73 L1190.78 1575.19 L1191.34 1578.52 L1193.18 1581.05 L1194.02 1584.67 L1195.78 1587.20 L1196.70 1590.82 L1198.48 1593.00 L1199.27 1596.62 L1200.94 1599.15 L1201.85 1602.77 L1203.71 1605.67 L1204.50 1608.92 L1206.36 1611.46 L1206.97 1614.72 L1209.04 1618.70 L1209.63 1621.96 L1211.64 1624.49 L1212.30 1627.39 L1213.70 1629.56 L1213.39 1630.64 L1212.13 1631.74 Z M1440.55 1631.75 L1400.73 1631.75 L1396.75 1631.29 L1391.50 1631.73 L1388.42 1630.22 L1384.21 1624.85 L1383.36 1621.78 L1381.55 1620.00 L1378.17 1614.35 L1373.95 1609.22 L1372.50 1606.08 L1368.74 1601.68 L1367.49 1598.43 L1363.37 1593.72 L1362.36 1591.18 L1358.27 1585.76 L1357.16 1583.22 L1353.13 1578.15 L1352.23 1575.21 L1347.79 1570.19 L1346.94 1567.30 L1342.81 1562.23 L1341.73 1559.49 L1335.94 1552.29 L1334.13 1551.07 L1331.95 1550.63 L1289.96 1550.58 L1288.51 1550.90 L1287.79 1551.67 L1287.76 1629.20 L1286.70 1631.09 L1285.62 1631.73 L1254.49 1631.74 L1249.78 1631.34 L1240.37 1631.75 L1238.56 1630.58 L1237.98 1629.20 L1238.50 1610.01 L1238.14 1417.43 L1238.31 1414.53 L1238.92 1413.51 L1240.37 1412.69 L1242.54 1412.34 L1366.34 1412.89 L1372.86 1414.68 L1381.55 1415.32 L1386.25 1417.38 L1390.96 1418.07 L1393.17 1419.60 L1396.75 1420.76 L1398.92 1422.34 L1401.81 1423.22 L1406.52 1425.98 L1414.15 1432.63 L1422.67 1442.41 L1427.50 1450.73 L1428.34 1455.08 L1430.38 1458.34 L1431.03 1464.13 L1432.70 1468.83 L1433.14 1471.73 L1433.13 1493.09 L1432.74 1495.98 L1430.95 1500.69 L1430.38 1505.39 L1428.61 1508.03 L1427.52 1512.45 L1426.07 1514.27 L1422.45 1521.09 L1417.02 1528.67 L1411.10 1534.35 L1405.44 1537.88 L1403.99 1539.43 L1400.73 1540.58 L1398.56 1542.31 L1395.66 1543.27 L1393.49 1545.00 L1389.51 1546.02 L1386.85 1547.75 L1386.19 1549.56 L1388.30 1552.45 L1389.25 1554.99 L1391.32 1557.11 L1392.13 1559.69 L1401.47 1572.00 L1405.08 1578.20 L1409.31 1582.86 L1410.44 1585.39 L1416.95 1594.08 L1418.01 1596.62 L1419.97 1598.43 L1423.09 1604.22 L1425.04 1606.03 L1428.61 1612.12 L1432.89 1616.89 L1436.19 1622.32 L1438.18 1624.49 L1439.10 1627.05 L1441.64 1629.15 L1441.64 1630.81 L1440.55 1631.75 Z M648.87 1631.73 L627.15 1631.39 L620.00 1631.73 L618.10 1630.45 L617.43 1629.20 L616.91 1523.49 L617.19 1452.54 L616.29 1451.76 L614.48 1451.49 L543.17 1451.32 L541.98 1450.01 L541.22 1446.75 L541.44 1430.10 L542.16 1426.12 L541.84 1414.90 L542.23 1413.81 L543.53 1412.83 L544.98 1412.46 L743.35 1412.39 L746.25 1412.79 L747.87 1414.17 L747.45 1435.17 L747.74 1448.92 L746.61 1451.11 L744.08 1451.64 L667.70 1451.55 L666.25 1451.71 L665.21 1452.54 L665.46 1629.20 L664.80 1630.54 L662.99 1631.68 L660.09 1631.34 L648.87 1631.73 Z M1341.55 1515.89 L1354.76 1514.87 L1363.81 1513.53 L1366.34 1511.77 L1369.24 1511.00 L1372.86 1508.35 L1377.93 1503.56 L1380.82 1499.96 L1381.54 1497.07 L1383.65 1492.72 L1383.75 1474.99 L1383.35 1473.18 L1381.65 1470.64 L1380.73 1466.66 L1378.29 1462.96 L1372.14 1457.13 L1369.60 1456.31 L1367.07 1454.39 L1363.81 1453.82 L1358.74 1451.91 L1289.96 1451.38 L1288.13 1451.82 L1287.36 1453.99 L1287.49 1511.19 L1288.15 1515.66 L1289.60 1516.23 L1293.94 1515.37 L1298.65 1515.81 L1313.85 1515.91 L1317.84 1515.42 L1341.55 1515.89 Z M1123.90 1542.68 L1125.26 1542.39 L1126.10 1541.59 L1125.90 1539.06 L1123.95 1536.16 L1123.08 1533.22 L1121.27 1531.10 L1120.46 1527.84 L1118.74 1525.55 L1117.65 1521.42 L1115.92 1518.79 L1115.08 1515.17 L1113.18 1512.63 L1112.50 1508.29 L1110.73 1505.76 L1109.84 1502.14 L1108.04 1499.96 L1107.23 1495.98 L1105.70 1493.81 L1104.62 1489.76 L1102.77 1487.29 L1102.15 1484.04 L1100.27 1481.14 L1099.71 1478.24 L1097.58 1474.26 L1096.99 1471.37 L1094.96 1468.47 L1094.36 1465.21 L1092.53 1461.96 L1091.71 1457.97 L1089.58 1452.91 L1088.69 1451.83 L1087.61 1451.85 L1086.84 1452.91 L1086.52 1457.83 L1084.74 1460.51 L1083.97 1464.13 L1082.03 1467.38 L1081.55 1471.00 L1079.38 1474.62 L1078.67 1478.97 L1076.74 1481.14 L1076.17 1484.40 L1074.21 1487.23 L1073.49 1490.28 L1071.68 1493.27 L1070.82 1497.07 L1068.91 1499.60 L1068.22 1503.22 L1066.25 1506.61 L1065.78 1510.46 L1063.94 1512.63 L1063.06 1515.89 L1061.26 1518.43 L1060.26 1522.77 L1058.41 1525.67 L1057.92 1528.83 L1056.15 1531.10 L1055.07 1534.72 L1053.56 1536.89 L1052.29 1541.59 L1053.04 1542.32 L1055.03 1542.69 L1123.90 1542.68 Z';
  var BLOCO = { x0: 120, x1: 1442, y0: 219, y1: 1632 };
  var NUCLEO = { x0: 453, x1: 1020, y0: 465, y1: 1033 };

  /* ---------- utilidades ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, at, pai) {
    var n = document.createElementNS(NS, tag);
    for (var k in at) n.setAttribute(k, at[k]);
    if (pai) pai.appendChild(n);
    return n;
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function fase(t, f) { return clamp((t - f[0]) / (f[1] - f[0])); }
  function easeOut(p) { return 1 - Math.pow(1 - p, 3); }
  function easeInOut(p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function bezierCortina(p) { // cubic-bezier(.7,0,.2,1), aproximação por Newton
    var x = p, i, cx = 3 * .7, bx = 3 * (.2 - .7) - cx, ax = 1 - cx - bx, cy = 0, by = 3, ay = -2;
    for (i = 0; i < 6; i++) {
      var fx = ((ax * x + bx) * x + cx) * x - p, d = (3 * ax * x + 2 * bx) * x + cx;
      if (Math.abs(d) < 1e-6) break; x -= fx / d;
    }
    return ((ay * x + by) * x + cy) * x;
  }
  function hexRgb(h) {
    if (h.indexOf('rgb') === 0) return h.match(/[\d.]+/g).slice(0, 3).map(Number);
    h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); });
  }
  function mistura(a, b, p) {
    var x = hexRgb(a), y = hexRgb(b);
    return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * p); }).join(',') + ')';
  }
  var base = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.slice(0, s.lastIndexOf('/') + 1) : 'assets/abertura/';
  })();

  /* ---------- montagem ---------- */
  var raiz = document.createElement('div');
  raiz.className = 'retear-intro';
  raiz.setAttribute('role', 'presentation');
  raiz.style.setProperty('--ri-fundo', tema.fundo);
  raiz.style.setProperty('--ri-grade', tema.grade);
  raiz.style.setProperty('--ri-pular', tema.pular);
  raiz.style.animationDelay = (CONFIG.limiteMs / 1000) + 's';

  var cortina = document.createElement('div');
  cortina.className = 'retear-intro__cortina';
  raiz.appendChild(cortina);
  var orbe = document.createElement('div'); orbe.className = 'retear-intro__orbe'; cortina.appendChild(orbe);
  var grade = document.createElement('div'); grade.className = 'retear-intro__grade'; cortina.appendChild(grade);

  var svg = el('svg', { 'class': 'retear-intro__palco', 'aria-hidden': 'true' });
  cortina.appendChild(svg);
  var defs = el('defs', {}, svg);
  var GRANDE = { maskUnits: 'userSpaceOnUse', x: -2000, y: -2000, width: 6000, height: 6000 };

  var mBarras = el('mask', Object.assign({ id: 'ri-m-barras' }, GRANDE), defs);
  el('rect', { x: -2000, y: -2000, width: 6000, height: 6000, fill: '#fff' }, mBarras);
  var mFios = el('mask', Object.assign({ id: 'ri-m-fios' }, GRANDE), defs);
  el('rect', { x: -2000, y: -2000, width: 6000, height: 6000, fill: '#fff' }, mFios);

  var vaos = []; // aberturas na barra onde o fio passa por cima
  LINHAS.forEach(function (y, r) {
    BARRAS.forEach(function (x, c) {
      if ((r + c) % 2 === 0) {
        var meia = W_FIO / 2 + FOLGA;
        vaos.push({ r: r, c: c, x: x, y: y, meia: meia, quando: null,
          n: el('rect', { x: x - W_BARRA, y: y, width: W_BARRA * 2, height: 0, fill: '#000' }, mBarras) });
      } else {
        var mx = W_BARRA / 2 + FOLGA, my = W_FIO / 2 + CONT + 2;
        el('rect', { x: x - mx, y: y - my, width: mx * 2, height: my * 2, fill: '#000' }, mFios);
      }
    });
  });

  var mNome = el('mask', Object.assign({ id: 'ri-m-nome' }, GRANDE), defs);
  el('path', { d: NOME_D, fill: '#fff', 'fill-rule': 'evenodd' }, mNome);
  var gVarre = el('linearGradient', { id: 'ri-g-varre', gradientUnits: 'userSpaceOnUse',
    x1: NOME.x, x2: NOME.x + NOME.w, y1: 0, y2: 0, spreadMethod: 'reflect' }, defs);
  tema.nomeVarredura.forEach(function (c, i) { el('stop', { offset: i / 2, 'stop-color': c }, gVarre); });
  var gFinal = el('linearGradient', { id: 'ri-g-final', gradientUnits: 'userSpaceOnUse',
    x1: NOME.x, x2: NOME.x + NOME.w, y1: 0, y2: 0 }, defs);
  el('stop', { offset: NOME.corte, 'stop-color': tema.nomeFinal[0] }, gFinal);
  el('stop', { offset: NOME.corte, 'stop-color': tema.nomeFinal[1] }, gFinal);

  var camera = el('g', { visibility: 'hidden' }, svg);
  var gLogo = el('g', {}, camera);

  /* barras: borda na própria cor (espessura do logo oficial), desenhadas de cima para baixo */
  var gBarras = el('g', { mask: 'url(#ri-m-barras)' }, gLogo);
  var barras = BARRAS.map(function (x) {
    var L = BARRA_Y[1] - BARRA_Y[0];
    var a = { x1: x, x2: x, y1: BARRA_Y[0], y2: BARRA_Y[1], 'stroke-linecap': 'round', fill: 'none',
      'stroke-dasharray': L + ' ' + (L + 200), 'stroke-dashoffset': L };
    var c = el('line', Object.assign({ stroke: tema.barra, 'stroke-width': W_BARRA + CONT * 2 }, a), gBarras);
    var b = el('line', Object.assign({ stroke: tema.barra, 'stroke-width': W_BARRA }, a), gBarras);
    return { c: c, b: b, L: L, atraso: Math.random() * 0.4, dur: 0.5 + Math.random() * 0.35 };
  });

  /* fios: borda na própria cor, tecidos a partir dos conectores */
  var gFios = el('g', { mask: 'url(#ri-m-fios)' }, gLogo);
  var fios = {};
  Object.keys(FIOS).forEach(function (k) {
    var larg = W_FIO;
    var a = { d: FIOS[k], fill: 'none', 'stroke-linecap': 'butt', 'stroke-linejoin': 'round',
      'stroke-dasharray': '0 100000' };
    var c = el('path', Object.assign({ stroke: '#fff', 'stroke-width': larg + CONT * 2 }, a), gFios);
    var p = el('path', Object.assign({ stroke: '#fff', 'stroke-width': larg }, a), gFios);
    fios[k] = { c: c, p: p, L: 1 };
  });

  /* conectores */
  var gCon = el('g', {}, gLogo);
  var conectores = CONECTORES.map(function (pt) {
    var g = el('g', { transform: 'translate(' + pt[0] + ' ' + pt[1] + ') scale(0)' }, gCon);
    var anel = el('circle', { r: pt[2], fill: 'none', stroke: '#fff', 'stroke-width': pt[3] }, g);
    var brilho = el('circle', { r: pt[2], fill: 'none', stroke: '#fff', 'stroke-width': 6, opacity: 0 }, g);
    return { g: g, anel: anel, brilho: brilho, pt: pt };
  });

  /* nome */
  var gNome = el('g', { mask: 'url(#ri-m-nome)', opacity: 0 }, gLogo);
  var nomeVarre = el('rect', { x: NOME.x - 10, y: NOME.y - 10, width: NOME.w + 20, height: NOME.h + 20, fill: 'url(#ri-g-varre)' }, gNome);
  var nomeFinal = el('rect', { x: NOME.x - 10, y: NOME.y - 10, width: NOME.w + 20, height: NOME.h + 20, fill: 'url(#ri-g-final)', opacity: 0 }, gNome);

  var pular = document.createElement('button');
  pular.type = 'button';
  pular.className = 'retear-intro__pular';
  pular.textContent = 'Pular';
  pular.setAttribute('aria-label', 'Pular abertura');
  if (CONFIG.botaoPular) raiz.appendChild(pular);

  document.documentElement.appendChild(raiz);
  // o HUD de campanhas espera a abertura terminar (ver retear-intro.css)
  document.documentElement.classList.add('retear-abertura-ativa');

  /* ---------- medidas que dependem do layout ---------- */
  var vw, vh, S0, S1, C0, C1, A, B;
  function medir() {
    vw = window.innerWidth; vh = window.innerHeight;
    S0 = Math.min(0.8 * vw / (NUCLEO.x1 - NUCLEO.x0), 0.8 * vh / (NUCLEO.y1 - NUCLEO.y0));
    var alvo = 460;
    var heroi = document.querySelector('.hero-core');
    if (heroi) { var r = heroi.getBoundingClientRect(); if (r.width > 40) alvo = r.width * CONFIG.escalaFinal; }
    var bw = BLOCO.x1 - BLOCO.x0, bh = BLOCO.y1 - BLOCO.y0;
    S1 = Math.min(alvo / bw, 0.84 * vw / bw, 0.72 * vh / bh);
    C0 = [(NUCLEO.x0 + NUCLEO.x1) / 2, (NUCLEO.y0 + NUCLEO.y1) / 2];
    C1 = [(BLOCO.x0 + BLOCO.x1) / 2, (BLOCO.y0 + BLOCO.y1) / 2];
  }
  function percursos() {
    Object.keys(fios).forEach(function (k) {
      var L = fios[k].p.getTotalLength();
      fios[k].L = L;
      [fios[k].c, fios[k].p].forEach(function (n) {
        n.setAttribute('stroke-dasharray', L + ' ' + (L + 400));
        n.setAttribute('stroke-dashoffset', L);
      });
    });
    A = fios.A1.L + fios.A2.L; B = fios.B1.L + fios.B2.L;
    // instante (fração do percurso) em que cada fio chega a cada vão que ele cobre
    var dono = { 0: ['A1', 0], 1: ['A2', fios.A1.L], 2: ['B2', fios.B1.L], 3: ['B1', 0] };
    vaos.forEach(function (v) {
      var k = dono[v.r][0], ini = dono[v.r][1], p = fios[k].p, L = fios[k].L, melhor = null;
      for (var s = 0; s <= L; s += 3) {
        var q = p.getPointAtLength(s);
        if (Math.abs(q.y - v.y) < 6 && Math.abs(q.x - v.x) < 3) { melhor = s; break; }
      }
      var total = k.charAt(0) === 'A' ? A : B;
      v.quando = melhor === null ? 0.5 : (ini + melhor) / total;
    });
  }

  /* ---------- quadro ---------- */
  function desenhar(t) {
    // fundo
    var pf = easeOut(fase(t, T.fundo));
    grade.style.opacity = (0.35 * pf).toFixed(3);
    orbe.style.opacity = (tema.orbe * pf).toFixed(3);

    // urdume descendo, cada fio no seu tempo
    var pb = fase(t, T.barras);
    barras.forEach(function (b) {
      var p = easeOut(clamp((pb - b.atraso) / b.dur));
      var off = (b.L * (1 - p)).toFixed(1);
      b.c.setAttribute('stroke-dashoffset', off); b.b.setAttribute('stroke-dashoffset', off);
    });

    // trama: os dois fios correm juntos, da direita para a esquerda e de volta
    var pt0 = fase(t, T.trama), pt = 0.5 * pt0 + 0.5 * easeInOut(pt0);
    function avancar(k1, k2, total) {
      var feito = pt * total;
      [[k1, 0], [k2, fios[k1].L]].forEach(function (par) {
        var f = fios[par[0]], d = clamp((feito - par[1]) / f.L);
        var off = (f.L * (1 - d)).toFixed(1);
        f.c.setAttribute('stroke-dashoffset', off); f.p.setAttribute('stroke-dashoffset', off);
      });
    }
    avancar('A1', 'A2', A); avancar('B1', 'B2', B);

    // o urdume se abre quando o fio passa por cima
    vaos.forEach(function (v) {
      var antes = 45 / (v.r < 2 ? A : B);
      var p = easeOut(clamp((pt - (v.quando - antes)) / 0.04));
      var m = v.meia * p;
      v.n.setAttribute('y', (v.y - m).toFixed(1)); v.n.setAttribute('height', (m * 2).toFixed(1));
    });

    // cor: a trama clara assenta nas cores da marca
    var pc = easeInOut(fase(t, T.cor));
    var corA = mistura(tema.tramaA[0], tema.tramaA[1], pc), corB = mistura(tema.tramaB[0], tema.tramaB[1], pc);
    ['A1', 'B1'].forEach(function (k) { fios[k].p.setAttribute('stroke', corA); fios[k].c.setAttribute('stroke', corA); });
    ['A2', 'B2'].forEach(function (k) { fios[k].p.setAttribute('stroke', corB); fios[k].c.setAttribute('stroke', corB); });

    // conectores: as duas fontes nascem com a trama; o do meio fecha o circuito
    var pIni = easeOut(fase(t, [T.trama[0], T.trama[0] + 250 * K]));
    var pCon = fase(t, T.conexao);
    conectores.forEach(function (c, i) {
      var s = i === 1 ? easeOut(clamp(pCon * 2.2)) : pIni;
      c.g.setAttribute('transform', 'translate(' + c.pt[0] + ' ' + c.pt[1] + ') scale(' + s.toFixed(3) + ')');
      c.anel.setAttribute('stroke', i === 1 ? corB : corA);
      var pulso = i === 1 ? pCon : clamp((pCon - 0.25) / 0.75);
      c.brilho.setAttribute('r', (c.pt[2] + 70 * easeOut(pulso)).toFixed(1));
      c.brilho.setAttribute('opacity', (pulso > 0 && pulso < 1 ? 0.7 * (1 - pulso) : 0).toFixed(3));
      c.brilho.setAttribute('stroke', i === 1 ? corB : corA);
    });

    // nome: varredura nas três cores e assentamento
    var pn = fase(t, T.nome);
    gNome.setAttribute('opacity', easeOut(clamp(pn * 2.5)).toFixed(3));
    var desl = (1 - easeInOut(pn)) * NOME.w * 1.2;
    gVarre.setAttribute('x1', (NOME.x - desl).toFixed(1)); gVarre.setAttribute('x2', (NOME.x + NOME.w - desl).toFixed(1));
    nomeFinal.setAttribute('opacity', easeInOut(clamp((pn - 0.55) / 0.45)).toFixed(3));

    // câmera: do urdume em close ao logo inteiro no tamanho do hero
    var pz = easeInOut(fase(t, T.zoom));
    var s = Math.exp(Math.log(S0) + (Math.log(S1) - Math.log(S0)) * pz);
    var cx = C0[0] + (C1[0] - C0[0]) * pz, cy = C0[1] + (C1[1] - C0[1]) * pz;

    // cortina: sobe com a borda em curva e leva o logo junto
    var pk = bezierCortina(fase(t, T.cortina));
    var amp = Math.min(0.32 * vh, 0.22 * vw);
    var yb = (vh + amp) * (1 - pk);
    if (pk > 0) {
      var pts = ['0 0', vw + 'px 0'];
      for (var i = 48; i >= 0; i--) {
        var x = vw * i / 48;
        pts.push(x.toFixed(1) + 'px ' + (yb - amp * Math.sin(Math.PI * i / 48)).toFixed(1) + 'px');
      }
      cortina.style.clipPath = 'polygon(' + pts.join(',') + ')';
    }
    var sobe = (vh + amp) * pk;
    camera.setAttribute('transform', 'translate(' + (vw / 2 - cx * s).toFixed(2) + ' ' +
      (vh / 2 - cy * s - sobe).toFixed(2) + ') scale(' + s.toFixed(4) + ')');
    camera.setAttribute('visibility', 'visible');
  }

  /* ---------- ciclo ---------- */
  var inicio = null, rodando = true, quadro = 0;
  function terminar(motivo) {
    if (!rodando) return;
    rodando = false;
    cancelAnimationFrame(quadro);
    try { if (CONFIG.ativa) sessionStorage.setItem('retear:abertura', '1'); } catch (e) {}
    var fim = function () {
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
      document.documentElement.classList.remove('retear-abertura-ativa');
      document.removeEventListener('keydown', teclas, true);
      document.dispatchEvent(new CustomEvent('retear:abertura:fim', { detail: { motivo: motivo } }));
    };
    if (motivo === 'concluida') { fim(); return; }
    raiz.classList.add('retear-intro--saindo');
    setTimeout(fim, 260);
  }
  function passo(agora) {
    if (!rodando) return;
    if (inicio === null) inicio = agora;
    var t = agora - inicio;
    try { desenhar(Math.min(t, DUR)); } catch (e) { terminar('erro'); return; }
    if (t >= DUR) { terminar('concluida'); return; }
    quadro = requestAnimationFrame(passo);
  }
  function teclas(e) {
    if (!rodando) return;
    if (e.key === 'Escape') { e.preventDefault(); terminar('pulada'); return; }
    if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'Tab'].indexOf(e.key) >= 0) e.preventDefault();
  }
  pular.addEventListener('click', function (e) { e.stopPropagation(); terminar('pulada'); });
  if (CONFIG.pularComToque) raiz.addEventListener('click', function () { if (inicio !== null) terminar('pulada'); });
  ['wheel', 'touchmove'].forEach(function (ev) {
    raiz.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener('keydown', teclas, true);
  setTimeout(function () { terminar('limite'); }, CONFIG.limiteMs);

  function comecar() {
    try { medir(); percursos(); } catch (e) { terminar('erro'); return; }
    if (reduzido) {
      // movimento reduzido: o logo pronto, parado, e saída curta
      T.zoom = [-2, -1]; T.trama = [-2, -1]; T.barras = [-2, -1]; T.cor = [-2, -1];
      T.conexao = [-2, -1]; T.nome = [-2, -1]; T.fundo = [-2, -1];
      desenhar(0);
      setTimeout(function () { terminar('reduzida'); }, 700);
      return;
    }
    quadro = requestAnimationFrame(passo);
  }
  window.addEventListener('resize', function () { if (rodando) medir(); });
  // começa assim que a camada existe; quando o hero carregar, o tamanho final é remedido
  comecar();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { if (rodando) medir(); });
  }

  window.RetearAbertura = { pular: function () { terminar('pulada'); } };
})();
