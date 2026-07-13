# Fiscalização da listagem

1. Coloca a listagem de gratificações lá e aperta em enviar.
2. O sistema:
   - Compara a listagem de gratificações com a listagem de membros do fórum (BBCode do tópico )
   - Puxa os dados de último login dos membros via API disponibilizada pelo Habbo

3. Feito isso, ele retorna:
   - Policiais inativos da polícia
   - Policiais que estejam 5d off+ e sem licença
   - Policiais que não fazem parte do Oficialato
     Além disso, retorna quais desses policiais estão presentes no grupo [RCC] Academia Policial no Habbo

4. O Conselheiro verifica manualmente essas informações para printar, insere nos campos e clica em Enviar. Quando ele envia, o requerimento é postado na listagem de membros formatado

## Api Habbo spec

Endpoint: https://habbo.com.br/api/public/users

Input: queryString "name"

Response:

    ```json
      {
         "uniqueId": "hhus-abcde12345",
         "name": "whatwasit",
         "figureString": "hr-100.hd-180-10.ch-808-64.lg-270-82.sh-290-64.ha-1006.fa-1205-64",
         "motto": "I love Habbo!",
         "online": false,
         "lastAccessTime": "2024-08-07T12:53:20.000+0000",
         "memberSince": "2022-02-03T10:19:39.000+0000",
         "profileVisible": true,
         "currentLevel": 5,
         "currentLevelCompletePercent": 60,
         "totalExperience": 69,
         "starGemCount": 5,
         "selectedBadges": []
      }

      ```

## Planilha spec

GET `post?p=1057429&mode=quote`
Vai retronar um HTML. Dentro desse HTML tem um textarea com ID `text_editor_textarea`, o conteúdo do textarea é um BBCcode no formato abaixo você precisa interpretar esse BBCode pra saber quais os nicks dos usuários ativos. É a sua fonte de verdade

```bbcode
   [table style="overflow: hidden; border-radius: 10px; width: 100%; font-family: Lexend Deca; font-size: 14px;"][tr style="border: none !important;"][td style="border: none !important; padding: 0px; width: 100%;" bgcolor="#4C8613"][img]https://i.imgur.com/q67aLTr.png[/img][/td][/tr]

[tr style="border: none !important;"][td style="border: none !important; padding: 5px; width: 100%;" bgcolor="#4C8613"][table style="overflow: hidden; border-radius: 10px; width: 60%; margin: 0 auto; margin-top: -40px; z-index: 2; position: relative;"][tr style="border: none !important;"][td style="border: none !important; padding: 0px; width: 100%;" bgcolor="#080D01"][table style="overflow: hidden; border-radius: 10px"][tr style="border: none !important;"][td style="border: none !important; padding: 3px; width: 100%;" bgcolor="#080D01"][size=20][b][font=Poppins][color=#F0F0F0]LISTAGEM DE MEMBROS[/color][/font][/b][/size][/td][/tr][/table][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin: 0 auto; margin-top: -20px; z-index: 1; position: relative;"][tr style="border: none !important;"][td style="border: none !important; padding: 0px; width: 100%;" bgcolor="#080D01"][table style="overflow: hidden; border-radius: 10px; width: 100%;"][tr style="border: none !important;"][td style="border: none !important; padding: 10px; padding-top: 40px; padding-left: 40px; padding-bottom: 0px; width: 100%;" bgcolor="#F0F0F0"][table style="overflow: hidden; border-radius: 10px; width: 250px; height: 10px; position: absolute; left: 0; transform: translate(19px, -19px); z-index: 2; height: 10px;"][tr][td style="padding: 5px; width: 180px;" bgcolor="#4C8613"][font=Poppins][color=#F0F0F0][size=16][b]LÍDER [L.CFO][/b][/size][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 75px; height: 10px; position: absolute; left: 0; transform: translate(106px, -34px); z-index: 2; height: 10px;"][tr][td style="padding: 2px; width: 180px;" bgcolor="#C9AC03"][font=Poppins][color=#080D01][b][size=12][01/01][/size][/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: 0px; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 10px; padding-top: 0px;width: 100%;" bgcolor="#FFFFFF"][img]https://www.habbo.com.br/habbo-imaging/avatarimage?user=,Raity&action=crr=5&direction=2&head_direction=11&gesture=sml&size=b[/img]
01 • [color=#457A11][b],Raity[/b][/color] - 08 Ago 2022 - 29 Jan 2025[/td][/tr][/table]

[table style="overflow: hidden; border-radius: 10px; width: 250px; height: 10px; position: absolute; left: 0; transform: translate(19px, -19px); z-index: 2; height: 10px;"][tr][td style="padding: 5px; width: 180px;" bgcolor="#4C8613"][font=Poppins][color=#F0F0F0][size=16][b]VICE-LÍDER [VL.CFO][/b][/size][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 75px; height: 10px; position: absolute; left: 0; transform: translate(106px, -34px); z-index: 2; height: 10px;"][tr][td style="padding: 2px; width: 180px;" bgcolor="#C9AC03"][font=Poppins][color=#080D01][b][size=12][01/02][/size][/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: 0px; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 10px; padding-top: 0px;width: 100%;" bgcolor="#FFFFFF"][img]https://www.habbo.com.br/habbo-imaging/avatarimage?user=rafael12333San&action=crr=5&direction=2&head_direction=11&gesture=sml&size=b[/img]
01 • [color=#457A11][b]rafael12333San[/b][/color] - 18 Fev 2025 - 06 Dez 2025[/td][/tr][/table]


[table style="overflow: hidden; border-radius: 10px; width: 250px; height: 10px; position: absolute; left: 0; transform: translate(19px, -19px); z-index: 2; height: 10px;"][tr][td style="padding: 5px; width: 180px;" bgcolor="#4C8613"][font=Poppins][color=#F0F0F0][size=16][b]CONSELHEIROS [Cons.CFO][/b][/size][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 75px; height: 10px; position: absolute; left: 0; transform: translate(106px, -34px); z-index: 2; height: 10px;"][tr][td style="padding: 2px; width: 180px;" bgcolor="#C9AC03"][font=Poppins][color=#080D01][b][size=12][06/06][/size][/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: 0px; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 10px; padding-top: 20px;width: 100%;" bgcolor="#FFFFFF"][table style="overflow: hidden; border-radius: 10px; width: 100%;" bgcolor="#FFFFFF"]

[tr style="border: none !important;"]
[td style="border: none !important; padding: 5px; width: 50%;"][table style="overflow: hidden; border-radius: 10px; width: auto; height: 10px; margin: 0 auto; position: relative; z-index: 2;"][tr][td style="padding: 5px;" bgcolor="#FFFFFF"][font=Poppins][color=#4C8613][b]DOCUMENTAÇÃO[/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: -14px; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 6px; padding-top: 12px; width: 100%; height: 39px;" bgcolor="#FFFFFF"][color=#457A11][b]Taroff[/b][/color] - 11 Mai 2025 - 07 Fev 2026[/td][/tr][/table][/td]
[td style="border: none !important; padding: 5px; width: 50%;"][table style="overflow: hidden; border-radius: 10px; width: auto; height: 10px; margin: 0 auto; position: relative; z-index: 2;"][tr][td style="padding: 5px;" bgcolor="#FFFFFF"][font=Poppins][color=#4C8613][b]ADMINISTRAÇÃO[/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: -14px; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 6px; padding-top: 12px; width: 100%; height: 39px;" bgcolor="#FFFFFF"][color=#457A11][b]graia1.[/b][/color] - 04 Fev 2025 - 04 Nov 2025[/td][/tr][/table][/td]
[/tr]

[tr style="border: none !important;"]
[td style="border: none !important; padding: 5px; width: 50%;"][table style="overflow: hidden; border-radius: 10px; width: auto; height: 10px; margin: 0 auto; position: relative; z-index: 2;"][tr][td style="padding: 5px;" bgcolor="#FFFFFF"][font=Poppins][color=#4C8613][b]CONTABILIDADE[/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: -14px; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 6px; padding-top: 12px; width: 100%; height: 39px;" bgcolor="#FFFFFF"][color=#457A11][b]-:Lisboa[/b][/color] - 26 Set 2025 - 06 Jun 2026[/td][/tr][/table][/td]
[td style="border: none !important; padding: 5px; width: 50%;"][table style="overflow: hidden; border-radius: 10px; width: auto; height: 10px; margin: 0 auto; position: relative; z-index: 2;"][tr][td style="padding: 5px;" bgcolor="#FFFFFF"][font=Poppins][color=#4C8613][b]ATUALIZAÇÃO[/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: -14px; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 6px; padding-top: 12px; width: 100%; height: 39px;" bgcolor="#FFFFFF"][color=#457A11][b]Fogo[/b][/color] - 18 Nov 2025 - 06 Jun 2026[/td][/tr][/table][/td]
[/tr]

[tr style="border: none !important;"]
[td style="border: none !important; padding: 5px; width: 50%;"][table style="overflow: hidden; border-radius: 10px; width: auto; height: 10px; margin: 0 auto; position: relative; z-index: 2;"][tr][td style="padding: 5px;" bgcolor="#FFFFFF"][font=Poppins][color=#4C8613][b]FINANÇAS[/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: -14px; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 6px; padding-top: 12px; width: 100%; height: 39px;" bgcolor="#FFFFFF"][color=#457A11][b]Medarda[/b][/color] - 24 Jan 2025 - 06 Ago 2025[/td][/tr][/table][/td]
[td style="border: none !important; padding: 5px; width: 50%;"][table style="overflow: hidden; border-radius: 10px; width: auto; height: 10px; margin: 0 auto; position: relative; z-index: 2;"][tr][td style="padding: 5px;" bgcolor="#FFFFFF"][font=Poppins][color=#4C8613][b]SEGURANÇA[/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: -14px; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 6px; padding-top: 12px; width: 100%; height: 39px;" bgcolor="#FFFFFF"][color=#457A11][b]Letyz[/b][/color] - 27 Mai 2025 - 06 Dez 2025[/td][/tr][/table][/td]
[/tr]

[/table][/td][/tr][/table]


[table style="overflow: hidden; border-radius: 10px; width: 250px; height: 10px; position: absolute; left: 0; transform: translate(19px, -19px); z-index: 2; height: 10px;"][tr][td style="padding: 5px; width: 180px;" bgcolor="#4C8613"][font=Poppins][color=#F0F0F0][size=16][b]ESTAGIÁRIOS [Est.CFO][/b][/size][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 75px; height: 10px; position: absolute; left: 0; transform: translate(106px, -34px); z-index: 2; height: 10px;"][tr][td style="padding: 2px; width: 180px;" bgcolor="#C9AC03"][font=Poppins][color=#080D01][b][size=12][04/05][/size][/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: 0px; text-align: left; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 10px; padding-top: 20px; width: 100%;" bgcolor="#FFFFFF"]01 • [color=#457A11][b]bi4858[/b][/color] - 17 Nov 2024 - 04 Nov 2025 [color=#C9AC03][b][L][/b][/color]
02 • [color=#457A11][b].:Sr.BobMen.:[/b][/color] - 01 Set 2025 - 03 Mai 2026 [color=#C9AC03][b][L][/b][/color]
03 • [color=#457A11][b].guilhefran.[/b][/color] - 18 Nov 2025 - 06 Jun 2026
04 • [color=#457A11][b]wesleythadeu_[/b][/color] - 06 Jan 2026 - 06 Jun 2026[/td][/tr][/table]


[table style="overflow: hidden; border-radius: 10px; width: 250px; height: 10px; position: absolute; left: 0; transform: translate(19px, -19px); z-index: 2; height: 10px;"][tr][td style="padding: 5px; width: 180px;" bgcolor="#4C8613"][font=Poppins][color=#F0F0F0][size=16][b]FISCALIZADOR [Fisc.CFO][/b][/size][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 75px; height: 10px; position: absolute; left: 0; transform: translate(106px, -34px); z-index: 2; height: 10px;"][tr][td style="padding: 2px; width: 180px;" bgcolor="#C9AC03"][font=Poppins][color=#080D01][b][size=12][11/10][/size][/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: 0px; text-align: left; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 10px; padding-top: 20px; width: 100%;" bgcolor="#FFFFFF"]01 • [color=#457A11][b]Severaa[/b][/color] - 08 Dez 2025 - 07 Fev 2026
02 • [color=#457A11][b]Crowfly,[/b][/color] - 19 Jan 2026 - 23 Mar 2026 [color=#C9AC03][b][L][/b][/color]
03 • [color=#457A11][b]willian67856[/b][/color] - 28 Dez 2025 - 06 Abr 2026
04 • [color=#457A11][b]ALLEHS@01[/b][/color] - 09 Jan 2026 - 03 Mai 2026
05 • [color=#457A11][b]gzrufino[/b][/color] - 24 Jan 2026 - 03 Mai 2026
06 • [color=#457A11][b]Wallzt[/b][/color] - 27 Dez 2025 - 06 Jun 2026
07 • [color=#457A11][b]carlosobama10.[/b][/color] - 01 Fev 2026 - 06 Jun 2026
08 • [color=#457A11][b]Tony,[/b][/color] - 09 Jan 2026 - 06 Jun 2026
09 • [color=#457A11][b]Nehanker[/b][/color] - 06 Mar 2026 - 06 Jun 2026
10 • [color=#457A11][b]realguila..[/b][/color] - 01 Abr 2026 - 21 Jun 2026
11 • [color=#457A11][b]mitojmcam[/b][/color] - 01 Abr 2026 - 21 Jun 2026[/td][/tr][/table]


[table style="overflow: hidden; border-radius: 10px; width: 250px; height: 10px; position: absolute; left: 0; transform: translate(19px, -19px); z-index: 2; height: 10px;"][tr][td style="padding: 5px; width: 180px;" bgcolor="#4C8613"][font=Poppins][color=#F0F0F0][size=16][b]AVALIADOR [Av.CFO][/b][/size][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 75px; height: 10px; position: absolute; left: 0; transform: translate(106px, -34px); z-index: 2; height: 10px;"][tr][td style="padding: 2px; width: 180px;" bgcolor="#C9AC03"][font=Poppins][color=#080D01][b][size=12][20/20][/size][/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: 0px; text-align: left; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 10px; padding-top: 20px; width: 100%;" bgcolor="#FFFFFF"]01 • [color=#457A11][b]LuizsFelip[/b][/color] - 06 Dez 2025 - 18 Jan 2026
02 • [color=#457A11][b]tchaumateu21[/b][/color] - 04 Jan 2026 - 20 Fev 2026
03 • [color=#457A11][b]NagatoBR18[/b][/color] - 21 Jan 2026 - 03 Mai 2026 [color=#C9AC03][b][L][/b][/color]
04 • [color=#457A11][b]YLINKED_[/b][/color] - 16 Mar 2026 - 03 Mai 2026
05 • [color=#457A11][b]Ballerion[/b][/color] - 18 Abr 2026 - 03 Mai 2026
06 • [color=#457A11][b]Samuel[/b][/color] - 01 Abr 2026 - 06 Jun 2026
07 • [color=#457A11][b]Didilim:XD[/b][/color] - 16 Abr 2026 - 06 Jun 2026
08 • [color=#457A11][b]DeividFLx3[/b][/color] - 22 Abr 2026 - 06 Jun 2026
09 • [color=#457A11][b]Das-[/b][/color] - 23 Abr 2026 - 06 Jun 2026 [color=#C9AC03][b][L][/b][/color]
10 • [color=#457A11][b]hiniest@[/b][/color] - 27 Abr 2026 - 06 Jun 2026
11 • [color=#457A11][b]Deimoos[/b][/color] - 01 Mai 2026 - 06 Jun 2026
12 • [color=#457A11][b]lgbq1234[/b][/color] - 02 Mai 2026 - 06 Jun 2026
13 • [color=#457A11][b]lpo[/b][/color] - 31 Mai 2026 - 21 Jun 2026 [color=#C9AC03][b][L][/b][/color]
14 • [color=#457A11][b]joaoarcanjo.ban[/b][/color] - 06 Jun 2026 - 21 Jun 2026
15 • [color=#457A11][b]Deusa[/b][/color] - 06 Mai 2026 - 07 Jul 2026
16 • [color=#457A11][b]pedrohlima[/b][/color] - 28 Mai 2026 - 07 Jul 2026
17 • [color=#457A11][b]!TKs[/b][/color] - 07 Jun 2026 - 07 Jul 2026
18 • [color=#457A11][b]eotankes[/b][/color] - 10 Jun 2026 - 07 Jul 2026
19 • [color=#457A11][b]Goufix[/b][/color] - 15 Jun 2026 - 07 Jul 2026
20 • [color=#457A11][b]alexandre2132[/b][/color] - 26 Jun 2026 - 07 Jul 2026[/td][/tr][/table]


[table style="overflow: hidden; border-radius: 10px; width: 250px; height: 10px; position: absolute; left: 0; transform: translate(19px, -19px); z-index: 2; height: 10px;"][tr][td style="padding: 5px; width: 180px;" bgcolor="#4C8613"][font=Poppins][color=#F0F0F0][size=16][b]PROFESSOR [P.CFO][/b][/size][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 75px; height: 10px; position: absolute; left: 0; transform: translate(106px, -34px); z-index: 2; height: 10px;"][tr][td style="padding: 2px; width: 180px;" bgcolor="#C9AC03"][font=Poppins][color=#080D01][b][size=12][25/30][/size][/b][/color][/font][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px; width: 100%; margin-top: 0px; text-align: left; box-shadow: 0 0 0 1px #4C8613; position: relative; z-index: 1;"][tr][td style="padding: 10px; padding-top: 20px; width: 100%;" bgcolor="#FFFFFF"]01 • [color=#457A11][b]kaka265[/b][/color] - 25 Jan 2026
02 • [color=#457A11][b]felipe.het[/b][/color] - 17 Abr 2026
03 • [color=#457A11][b].-Police-.[/b][/color] - 28 Abr 2026 [color=#C9AC03][b][L][/b][/color]
04 • [color=#457A11][b]ddo123[/b][/color] - 28 Abr 2026 [color=#C9AC03][b][L][/b][/color]
05 • [color=#457A11][b]minumfake[/b][/color] - 21 Mai 2026 [color=#C9AC03][b][L][/b][/color]
06 • [color=#457A11][b]Lucasbif.Ban[/b][/color] - 09 Jun 2026
07 • [color=#457A11][b]Menexes[/b][/color] - 11 Jun 2026
08 • [color=#457A11][b]mtotts[/b][/color] - 11 Jun 2026 [color=#C9AC03][b][L][/b][/color]
09 • [color=#457A11][b]MacTrevah[/b][/color] - 12 Jun 2026
10 • [color=#457A11][b]deisonferr[/b][/color] - 14 Jun 2026 [color=#C9AC03][b][L][/b][/color]
11 • [color=#457A11][b]Ariel..:.[/b][/color] - 14 Jun 2026
12 • [color=#457A11][b]Rafixz[/b][/color] - 15 Jun 2026 [color=#C9AC03][b][L][/b][/color]
13 • [color=#457A11][b]Davi.Enzo[/b][/color] - 18 Jun 2026
14 • [color=#457A11][b]Bruno.S[/b][/color] - 19 Jun 2026
15 • [color=#457A11][b]gihsih[/b][/color] - 21 Jun 2026
16 • [color=#457A11][b]mick244[/b][/color] - 25 Jun 2026
17 • [color=#457A11][b]Gudaan[/b][/color] - 26 Jun 2026
18 • [color=#457A11][b]Psy![/b][/color] - 21 Mai 2026
19 • [color=#457A11][b]ThyagoK[/b][/color] - 29 Jun 2026
20 • [color=#457A11][b]emillyvsm[/b][/color] - 29 Jun 2026
21 • [color=#457A11][b]BrunSRocha[/b][/color] - 30 Jun 2026
22 • [color=#457A11][b]Dr.Andrade.14[/b][/color] - 03 Jul 2026
23 • [color=#457A11][b]BlueSkies.[/b][/color] - 06 Jul 2026
24 • [color=#457A11][b]Zheds[/b][/color] - 06 Jul 2026
25 • [color=#457A11][b]-Magon[/b][/color] - 06 Jul 2026[/td][/tr][/table]

[table style="overflow: hidden; border-radius: 10px; width: 100%; box-shadow: 0 0 0 1px #4C8613;" bgcolor="#FFFFFF"][tr style="border: none !important;"][td style="border: none !important; padding: 10px; padding-right: 5px; width: 60%; vertical-align: top;"][table style="overflow: hidden; border-radius: 10px; width: 100%;" bgcolor="#61AC18"][tr style="border: none !important;"][td style="border: none !important; padding: 0px; width: 100%;"][spoiler=LICENÇAS/RESERVAS][table style="overflow: hidden; border-radius: 0px 0px 10px 10px; width: 105%; transform: translate(-25px, -8px); position: relative; z-index: 1;" bgcolor="#FFFFFF"][tr style="border: none !important;"][td style="border: none !important; padding: 5px; width: 100%;"][left][size=14][font=Poppins][color=#4C8613]➜ [b]LÍDERES EM LICENÇA/RESERVA:[/b][/color][/font]
• Nenhum líder em licença/reserva.

[font=Poppins][color=#4C8613]➜ [b]CONSELHEIROS EM LICENÇA/RESERVA:[/b][/color][/font]
• Nenhum conselheiro em licença/reserva.

[font=Poppins][color=#4C8613]➜ [b]ESTAGIÁRIOS EM LICENÇA/RESERVA:[/b][/color][/font]
• [b]bi4858[/b] - 17 Nov 2024 - 04 Nov 2025 [b][02 Jul 2026 até 12 Jul 2026][/b]
• [b].:Sr.BobMen.:[/b] - 01 Set 2025 - 03 Mai 2026 [b][16 Jun 2026 até 16 Jul 2026][/b]

[font=Poppins][color=#4C8613]➜ [b]FISCALIZADORES EM LICENÇA/RESERVA:[/b][/color][/font]
• [b]Crowfly,[/b] - 19 Jan 2026 - 23 Mar 2026 [b][16 Jun 2026 até 16 Jul 2026][/b]

[font=Poppins][color=#4C8613]➜ [b]AVALIADORES EM LICENÇA/RESERVA:[/b][/color][/font]
• [b]NagatoBR18[/b] - 21 Jan 2026 - 03 Mai 2026 [b][27 Jun 2026 até 08 Jul 2026][/b]
• [b]Das-[/b] - 23 Abr 2026 - 06 Jun 2026 [b][02 Jul 2026 até 09 Jul 2026][/b]
• [b]lpo[/b] - 31 Mai 2026 - 21 Jun 2026 [b][30 Jun 2026 até 07 Jul 2026][/b]

[font=Poppins][color=#4C8613]➜ [b]PROFESSORES EM LICENÇA/RESERVA:[/b][/color][/font]
• [b].-Police-.[/b] - 28 Abr 2026 [b][30 Jun 2026 até 30 Jul 2026][/b]
• [b]ddo123[/b] - 28 Abr 2026 [b][02 Jul 2026 até 17 Jul 2026][/b]
• [b]minumfake[/b] - 21 Mai 2026 [b][17 Jun 2026 até 17 Jul 2026][/b]
• [b]mtotts[/b] - 11 Jun 2026 [b][29 Jun 2026 até 29 Jul 2026][/b]
• [b]deisonferr[/b] - 14 Jun 2026 [b][16 Jun 2026 até 16 Jul 2026][/b]
• [b]Rafixz[/b] - 15 Jun 2026 [b][19 Jun 2026 até 19 Jul 2026][/b][/size][/left][/td][/tr][/table][/spoiler][/td][/tr][/table][/td]
[td style="border: none !important; padding: 10px; padding-left: 5px; width: 40%; vertical-align: top;"][table style="overflow: hidden; border-radius: 10px; width: 100%;" bgcolor="#61AC18"][tr style="border: none !important;"][td style="border: none !important; padding: 0px; width: 100%;"][spoiler="LEGENDA"][table style="overflow: hidden; border-radius: 0px 0px 10px 10px; width: 108%; transform: translate(-25px, -8px); position: relative; z-index: 1;" bgcolor="#FFFFFF"][tr style="border: none !important;"][td style="border: none !important; padding: 5px; width: 100%;"][left][size=14][color=#457A11][b][CE][/b][/color] • Membro em caso especial.

[color=#C9AC03][b][L][/b][/color] • Membro em licença para serviço.

[color=#9B001D][b][ADV:[/b] DD MMM AAAA[b]][/b][/color] • Data de expiração da advertência.[/size][/left][/td][/tr][/table][/spoiler][/td][/tr][/table][/td][/tr][/table]

[/td][/tr][/table][/td][/tr][/table][/td][/tr][/table][table style="overflow: hidden; border-radius: 10px 10px 0px 0px; width: auto; margin: 0 auto; margin-top: -31px; position: relative; z-index: 2;"][tr style="border: none !important;"][td style="border: none !important; padding: 3px;" bgcolor="#080D01"][color=#FFFFFF][font=Poppins][size=10]Direitos reservados ao [b]Centro de Formação de Oficiais[/b]. Design e ferramenta desenvolvidos por [b]Gmf[/b].[/size][/font][/color][/td][/tr][/table]
```

curl 'https://www.policiarcc.com/post' \
 --data-raw $'t=36730&message=%5Bquote%3D%22mitojmcam%22%5D%5Btable++style%3D%22border%3A+none\u0021important%3B+border-radius%3A+15px%3B+line-height%3A+0.5em%3B+overflow%3A+hidden%22+bgcolor%3D%22%231E2F37%22%5D%5Btr+style%3D%22border%3A+none\u0021important%3B+border-radius%3A+15px%3B+overflow%3A+hidden%22+bgcolor%3D%22%231E2F37%22%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+border-radius%3A+15px%3B+overflow%3A+hidden%22+bgcolor%3D%22%231E2F37%22%5D%5Bimg%5Dhttps%3A%2F%2F2img.net%2Fi.imgur.com%2FhUKm4dA.png%5B%2Fimg%5D%0A%0A%0A%5Btable++style%3D%22border%3A+none\u0021important%3B+border-radius%3A+15px%3B+line-height%3A+1.5em%3B+overflow%3A+hidden%22+bgcolor%3D%22FFFFFF%22%5D%5Btr+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22FFFFFF%22%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22FFFFFF%22%5D%5Btable++style%3D%22border%3A+none\u0021important%3B+border-radius%3A+15px%3B+overflow%3A+hidden%22+bgcolor%3D%22%2397B2B2%22%5D%5Btr+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22%2397B2B2%22%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22%2397B2B2%22%5D%5Bsize%3D18%5D%5Bfont%3DLexend+Deca%5D%5Bb%5D%5Bcolor%3D%22%231E2F37%22%5D%5BFERRAMENTA%5D+Verificador+de+Requisitos+%5BAux%C3%ADlio+p%2F+Dalt%C3%B4nicos%5D%5B%2Fcolor%5D%5B%2Fb%5D%5B%2Ffont%5D%5B%2Fsize%5D%5B%2Ftr%5D%5B%2Ftd%5D%5B%2Ftable%5D%5Bfont%3DLexend+Deca%5D%5Bjustify%5D%0AA+ferramenta+foi+desenvolvida+para+%5Bb%5Dgarantir+a+acessibilidade+e+a+inclus%C3%A3o+de+dalt%C3%B4nicos%5B%2Fb%5D%2C+auxiliando+na+%5Bb%5Dverifica%C3%A7%C3%A3o+dos+requisitos+de+tom+de+pele+e+acess%C3%B3rios%5B%2Fb%5D+conforme+os+padr%C3%B5es+necess%C3%A1rios+para+o+alistamento.+%5Bb%5DEsta+ferramenta+%C3%A9+tamb%C3%A9m+uma+forma+de+promover+a+igualdade+de+oportunidades%5B%2Fb%5D%2C+permitindo+que+qualquer+pessoa%2C+independente+de+limita%C3%A7%C3%B5es+visuais%2C+possa+se+certificar+de+que+est%C3%A1+adequada+%C3%A0s+exig%C3%AAncias.%0A%0APara+uma+valida%C3%A7%C3%A3o+positiva%2C+%5Bb%5Dambas+as+verifica%C3%A7%C3%B5es+devem+estar+marcadas+como+corretas%5B%2Fb%5D.+Caso+alguma+esteja+incorreta%2C+a+passagem+pela+recep%C3%A7%C3%A3o+ou+sala+de+controle+%5Bb%5Dn%C3%A3o+poder%C3%A1+ser+permitida%5B%2Fb%5D.+Sinta-se+%C3%A0+vontade+para+utilizar+a+ferramenta+%5Bb%5Dinclusive+para+checar+apenas+seu+tom+de+pele%5B%2Fb%5D%2C+sempre+que+quiser\u0021+%3A)%0A%0A%5Bb%5DDesenvolvido+em+abril+de+2024%5B%2Fb%5D+pelo+militar+%5Bb%5Dmitojmcam%5B%2Fb%5D%2C+com+%5Bb%5Dacessibilidade+especial+para+dalt%C3%B4nicos%5B%2Fb%5D.+%5Bb%5DPassou+por+uma+reformula%C3%A7%C3%A3o+e+nova+vers%C3%A3o+em+abril+de+2025%2C+um+ano+depois%5B%2Fb%5D%2C+buscando+incentivar+o+compromisso+com+a+inclus%C3%A3o.%5B%2Fjustify%5D%5B%2Ffont%5D%5B%2Ftr%5D%5B%2Ftd%5D%5B%2Ftable%5D%0A%0A%5Btable++style%3D%22border%3A+none\u0021important%3B+border-radius%3A+15px%3B+line-height%3A+1.5em%3B+overflow%3A+hidden%22+bgcolor%3D%22FFFFFF%22%5D%5Btr+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22FFFFFF%22%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22FFFFFF%22%5D%5Btable++style%3D%22border%3A+none\u0021important%3B+border-radius%3A+15px%3B+overflow%3A+hidden%22+bgcolor%3D%22%2397B2B2%22%5D%5Btr+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22%2397B2B2%22%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22%2397B2B2%22%5D%5Bsize%3D18%5D%5Bfont%3DLexend+Deca%5D%5Bb%5D%5Bcolor%3D%22%231E2F37%22%5DPR%C3%89-VISUALIZA%C3%87%C3%83O%5B%2Fcolor%5D%5B%2Fb%5D%5B%2Ffont%5D%5B%2Fsize%5D%5B%2Ftr%5D%5B%2Ftd%5D%5B%2Ftable%5D%5Bfont%3DLexend+Deca%5D%5Bjustify%5D%0A%5Bimg%5Dhttps%3A%2F%2F2img.net%2Fi.imgur.com%2FRH1OgM6.gif%5B%2Fimg%5D%5B%2Fjustify%5D%5B%2Ffont%5D%5B%2Ftr%5D%5B%2Ftd%5D%5B%2Ftable%5D%0A%0A%5Btable++style%3D%22border%3A+none\u0021important%3B+border-radius%3A+15px%3B+line-height%3A+1.5em%3B+overflow%3A+hidden%22+bgcolor%3D%22FFFFFF%22%5D%5Btr+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22FFFFFF%22%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22FFFFFF%22%5D%5Btable++style%3D%22border%3A+none\u0021important%3B+border-radius%3A+15px%3B+overflow%3A+hidden%22+bgcolor%3D%22%2397B2B2%22%5D%5Btr+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22%2397B2B2%22%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22%2397B2B2%22%5D%5Bsize%3D18%5D%5Bfont%3DLexend+Deca%5D%5Bb%5D%5Bcolor%3D%22%231E2F37%22%5DACESSO%5B%2Fcolor%5D%5B%2Fb%5D%5B%2Ffont%5D%5B%2Fsize%5D%5B%2Ftr%5D%5B%2Ftd%5D%5B%2Ftable%5D%5Bfont%3DLexend+Deca%5D%5Bcenter%5D%0AClique+no+%C3%ADcone+abaixo+para+acessar+a+ferramenta+de+verifica%C3%A7%C3%A3o+de+requisitos%3A%0A%5Bcenter%5D%5Btable++style%3D%22border-radius%3A+15px%3B+border%3A+none\u0021important%3B+color%3A+black%3B+overflow%3A+hidden%3B+width%3A+100%25%3B%22%5D%5Btr+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22%5D%5Btable++style%3D%22border-radius%3A+15px%3B+border%3A+none\u0021important%3B+color%3A+black%3B+overflow%3A+hidden%3B+width%3A+100%25%22%5D%5Btr+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%3B+height%3A+10%25%22%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%3B+width%3A+50%25%22%5D%5Btable++style%3D%22border-radius%3A+15px%3B+border%3A+1px+solid+%23e0e0e0%3B+color%3A+black%3B+overflow%3A+hidden%3B+width%3A+100%25%3B+RCC+-+S%C3%93+A+VERDADEIRA-color%3A+%23%2397B2B2%22%5D%5Btr+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22%2397B2B2%22%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%3B%22+bgcolor%3D%22%2397B2B2%22%5D%5Bfont%3DLexend+Deca%5D%5Bleft%5D%5Bsize%3D20%5D%5Bcolor%3D%231E2F37%5D%5Bb%5DAcessar+Ferramenta%5B%2Fb%5D%0A%5B%2Fsize%5D%5B%2Fcolor%5D%5B%2Fleft%5D%5B%2Ffont%5D%5B%2Ftd%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%3B+width%3A+8%25%3B%22+bgcolor%3D%22%231E2F37%22%5D%5Bright%5D%5Bcenter%5D%5Burl%3Dhttps%3A%2F%2Fverificador-daltonicos.vercel.app%5D%5Bimg%5Dhttps%3A%2F%2F2img.net%2Fi.imgur.com%2FCs08PPB.png%5B%2Fimg%5D%5B%2Furl%5D%5B%2Fcenter%5D%5B%2Fright%5D%5B%2Ftd%5D%5B%2Ftr%5D%5B%2Ftable%5D%5B%2Ftd%5D%5B%2Ftr%5D%5B%2Ftable%5D%5B%2Ftd%5D%5B%2Ftr%5D%5B%2Ftable%5D%5B%2Fcenter%5D%5B%2Fcenter%5D%5B%2Ffont%5D%5B%2Ftr%5D%5B%2Ftd%5D%5B%2Ftable%5D%0A%0A%5Btable++style%3D%22border-radius%3A+10px%3B+border%3A+none\u0021important%3B+font-weight%3A+400%3B+color%3A+black%3B+overflow%3A+hidden%3B+line-height%3A+1.3em%3B+width%3A+100%25%3B%22+bgcolor%3D%22%23FFFFFF%22%5D%5Btr+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%3B%22%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%3B%22%5D%5Bcenter%5D%5Btable++style%3D%22border-radius%3A+10px%3B+overflow%3A+hidden%3B+width%3A+100%25%22+bgcolor%3D%22EDECEC%22%5D%5Btr+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22EDECEC%22%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%3B+width%3A+8%25%22+bgcolor%3D%22EDECEC%22%5D%5Bcenter%5D%5Bimg%5Dhttps%3A%2F%2F2img.net%2Fi.imgur.com%2FCs08PPB.png%5B%2Fimg%5D%5B%2Fcenter%5D%5B%2Ftd%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%22+bgcolor%3D%22EDECEC%22%5D%5Bfont%3DLexend+Deca%5D%5Bsize%3D12%5D%5Bcolor%3D%231d1d1d%5DAtenciosamente%2C+Tenente%5Bb%5D%5Bcolor%3D%231d1d1d%5D+mitojmcam%5B%2Fcolor%5D%5B%2Fb%5D%0A%5Bsize%3D10%5D27+de+Abril+de+2025%5B%2Fsize%5D%5B%2Fcolor%5D%5B%2Fsize%5D%5B%2Ffont%5D%5B%2Ftd%5D%5Btd+style%3D%22border%3A+none\u0021important%3B+overflow%3A+hidden%3B+width%3A+8%25%22+bgcolor%3D%22EDECEC%22%5D%5Bimg%5Dhttps%3A%2F%2F2img.net%2Fi.imgur.com%2FCs08PPB.png%5B%2Fimg%5D%5B%2Ftd%5D%5B%2Ftr%5D%5B%2Ftable%5D%5B%2Fcenter%5D%5B%2Ftd%5D%5B%2Ftr%5D%5B%2Ftable%5D%5B%2Ftr%5D%5B%2Ftd%5D%5B%2Ftable%5D%5B%2Fquote%5D&tid=eda6e45b9b67322aab1867069c75694d&mode=reply&status=true&post=1&attach_sig=1&notify=1'
