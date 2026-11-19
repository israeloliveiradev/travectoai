import { Itinerary } from '../../types/index.js';

export const SAMPLE_ITINERARY: Itinerary = {
  "id": "sample-tokyo-day",
  "title": "Tóquio, Japão",
  "destination": "Tóquio",
  "cities": [
    {
      "name": "Tóquio",
      "region": "Japão",
      "center": {
        "lat": 35.6812,
        "lng": 139.7671
      }
    }
  ],
  "dateRange": {
    "startDate": "2026-04-06T00:00:00.000Z",
    "endDate": "2026-04-06T00:00:00.000Z",
    "durationInDays": 1
  },
  "budget": {
    "amount": 6000,
    "currency": "BRL",
    "tier": "moderate"
  },
  "travelersCount": 2,
  "style": {
    "type": "cultural",
    "pace": "balanced"
  },
  "days": [
    {
      "dayNumber": 1,
      "date": "seg., 06/04",
      "isoDate": "2026-04-06",
      "city": "Tóquio",
      "theme": "Tradição milenar e o futuro neon",
      "morning": [
        {
          "id": "35274d1f-4617-48e6-8df0-ee3fa0a7e841",
          "kind": "visit",
          "title": "Templo Senso-ji e Nakamise-dori",
          "description": "O templo mais antigo de Tóquio, com o portão Kaminarimon e a rua de lojas tradicionais que leva ao salão principal.",
          "location": "Asakusa",
          "category": "História e cultura",
          "timeSlot": "morning",
          "startTime": "09:00",
          "endTime": "11:00",
          "durationMinutes": 120,
          "estimatedCostPerPerson": {
            "amount": 0,
            "currency": "JPY"
          },
          "coordinates": {
            "lat": 35.7134,
            "lng": 139.79553
          },
          "coordinatesPrecision": "exact",
          "image": {
            "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Sensoji_2023.jpg/960px-Sensoji_2023.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
            "credit": "Wikipedia · Sensō-ji",
            "sourceUrl": "https://en.wikipedia.org/wiki/Sens%C5%8D-ji"
          },
          "localTip": "Visite antes das 09:00 para evitar aglomerações e saborear melopan fresquinho.",
          "sourceCitations": [],
          "transitToNext": {
            "distanceKm": 0.2,
            "durationMinutes": 3,
            "recommendedMode": "walk",
            "geometrySource": "street",
            "departsAt": "11:00",
            "walking": {
              "distanceMeters": 191,
              "durationMinutes": 3,
              "geometry": "{e~xE{yftYLuDb@B@dDTB",
              "steps": [
                {
                  "instruction": "Caminhe para este na calçada.",
                  "distanceMeters": 83
                },
                {
                  "instruction": "Vire à direita para Nakamise Street.",
                  "distanceMeters": 21
                },
                {
                  "instruction": "Vire à direita para Denbouin Street.",
                  "distanceMeters": 75
                },
                {
                  "instruction": "Vire à esquerda para Asakusa Chuo-dori.",
                  "distanceMeters": 12
                }
              ]
            }
          }
        }
      ],
      "afternoon": [
        {
          "id": "957063c3-0c11-4137-86a8-744019f2757c",
          "kind": "meal",
          "title": "Daikokuya Tempura",
          "description": "Casa de tempurá de Asakusa aberta em 1887, famosa pelo tendon com molho escuro.",
          "location": "Asakusa",
          "category": "Almoço",
          "timeSlot": "afternoon",
          "startTime": "12:00",
          "endTime": "13:00",
          "durationMinutes": 60,
          "estimatedCostPerPerson": {
            "amount": 2200,
            "currency": "JPY"
          },
          "coordinates": {
            "lat": 35.71274,
            "lng": 139.79559
          },
          "coordinatesPrecision": "exact",
          "meal": {
            "type": "lunch",
            "cuisine": "Japonesa (tempurá)",
            "mustTry": "Ebi tendon",
            "priceRange": {
              "min": 1800,
              "max": 3000,
              "currency": "JPY"
            }
          },
          "localTip": "A fila anda rápido; o tendon (tigela de arroz com tempurá) é o pedido clássico.",
          "sourceCitations": [],
          "transitToNext": {
            "distanceKm": 4.5,
            "durationMinutes": 26,
            "recommendedMode": "transit",
            "geometrySource": "street",
            "departsAt": "13:00",
            "publicTransit": {
              "lineName": "Linha Ginza",
              "lineCode": "G",
              "lineColor": "#FF9500",
              "operator": "Tokyo Metro",
              "vehicle": "metro",
              "direction": "Shibuya",
              "headwayMinutes": 4,
              "boardingStop": {
                "name": "Asakusa",
                "coordinates": {
                  "lat": 35.710838,
                  "lng": 139.79784
                }
              },
              "alightingStop": {
                "name": "Suehirocho",
                "coordinates": {
                  "lat": 35.70294,
                  "lng": 139.7717
                }
              },
              "intermediateStops": [
                "Tawaramachi",
                "Inaricho",
                "Ueno",
                "Ueno-hirokoji"
              ],
              "stopCount": 5,
              "walkToStop": {
                "distanceMeters": 414,
                "durationMinutes": 5,
                "geometry": "qc~xEczftYh@DR}DbHX@OH@Z_FJKYU",
                "steps": [
                  {
                    "instruction": "Caminhe para sul em Asakusa Chuo-dori.",
                    "distanceMeters": 23
                  },
                  {
                    "instruction": "Vire à esquerda.",
                    "distanceMeters": 65
                  },
                  {
                    "instruction": "Continue na calçada.",
                    "distanceMeters": 21
                  },
                  {
                    "instruction": "Vire à direita pela calçada.",
                    "distanceMeters": 163
                  },
                  {
                    "instruction": "Vire à esquerda pela calçada.",
                    "distanceMeters": 7
                  },
                  {
                    "instruction": "Vire à esquerda para Kaminarimon-dori.",
                    "distanceMeters": 101
                  },
                  {
                    "instruction": "Mantenha-se à esquerda em Azumabashi.",
                    "distanceMeters": 27
                  }
                ]
              },
              "waitMinutes": 2,
              "rideMinutes": 10,
              "rideGeometry": "ww}xEoggtY|GzDn@t@n@~ARfCcAvMkCtMaBrNuJ``ACp@NlAfBnF^dH|@vAbClAtBn@dOnBpBn@tDjBpB`@tMr@",
              "walkFromStop": {
                "distanceMeters": 779,
                "durationMinutes": 9,
                "geometry": "ef|xEadbtYAs@P{D|BLBy@vAHDgAJ@JwBxJr@dBVLkAHGZ?J{@x@Vq@K",
                "steps": [
                  {
                    "instruction": "Caminhe para este em Kuramaebashi-dori.",
                    "distanceMeters": 110
                  },
                  {
                    "instruction": "Vire à direita.",
                    "distanceMeters": 70
                  },
                  {
                    "instruction": "Vire à esquerda.",
                    "distanceMeters": 26
                  },
                  {
                    "instruction": "Vire à direita.",
                    "distanceMeters": 48
                  },
                  {
                    "instruction": "Vire à esquerda.",
                    "distanceMeters": 34
                  },
                  {
                    "instruction": "Vire à direita pela calçada.",
                    "distanceMeters": 7
                  },
                  {
                    "instruction": "Vire à esquerda pela calçada.",
                    "distanceMeters": 55
                  },
                  {
                    "instruction": "Vire à direita pela calçada.",
                    "distanceMeters": 198
                  },
                  {
                    "instruction": "Mantenha-se à direita para pegar a estrada pedonal.",
                    "distanceMeters": 74
                  },
                  {
                    "instruction": "Vire à esquerda pela calçada.",
                    "distanceMeters": 28
                  },
                  {
                    "instruction": "Mantenha-se à direita para pegar a estrada pedonal.",
                    "distanceMeters": 28
                  },
                  {
                    "instruction": "Vire à esquerda para continuar.",
                    "distanceMeters": 24
                  },
                  {
                    "instruction": "Faça uma curva fechada à direita.",
                    "distanceMeters": 37
                  },
                  {
                    "instruction": "Faça o retorno à esquerda e continue.",
                    "distanceMeters": 13
                  },
                  {
                    "instruction": "Use a escada.",
                    "distanceMeters": 16
                  }
                ]
              },
              "durationMinutes": 26,
              "fareEstimate": {
                "amount": 180,
                "currency": "JPY"
              },
              "paymentTip": "Use o cartão Suica ou Pasmo, físico ou no celular: basta encostar na catraca na entrada e na saída."
            },
            "rideHailing": {
              "serviceName": "Uber Taxi",
              "estimatedPriceRange": {
                "min": 1800,
                "max": 2300,
                "currency": "JPY"
              },
              "durationMinutes": 13,
              "distanceKm": 3.5,
              "geometry": "qc~xEczftYpIp@v@}LUQ`@DbF|C~DtDnLhHdDlCtAzAtRrV`BlAC|@a@jDN`LkBj^kAn^jNj@h@ZrA@TRMtERChBL"
            },
            "walking": {
              "distanceMeters": 3390,
              "durationMinutes": 42,
              "geometry": "qc~xEczftYfIp@QnCzBVAXbGf@FNl@JSfCbThIBOvDhBtDbCK~@NBGz@tEv@AzA|ExCSdBN~KiAzSNFy@jRy@xWH@Ez@rJd@GdBvFZ@\\vBJAJJs@x@Vq@K",
              "steps": [
                {
                  "instruction": "Caminhe para sul em Asakusa Chuo-dori.",
                  "distanceMeters": 184
                },
                {
                  "instruction": "Vire à direita pela calçada.",
                  "distanceMeters": 65
                },
                {
                  "instruction": "Vire à esquerda para a faixa de pedestres.",
                  "distanceMeters": 71
                },
                {
                  "instruction": "Vire à direita.",
                  "distanceMeters": 12
                },
                {
                  "instruction": "Vire à esquerda pela calçada.",
                  "distanceMeters": 61
                },
                {
                  "instruction": "Vire à direita pela calçada.",
                  "distanceMeters": 89
                },
                {
                  "instruction": "Vire à esquerda para a faixa de pedestres.",
                  "distanceMeters": 27
                },
                {
                  "instruction": "Vire à direita pela calçada.",
                  "distanceMeters": 63
                },
                {
                  "instruction": "Vire à esquerda.",
                  "distanceMeters": 405
                },
                {
                  "instruction": "Vire à esquerda para Kasuga-dori Avenue/453.",
                  "distanceMeters": 8
                },
                {
                  "instruction": "Vire à direita.",
                  "distanceMeters": 231
                },
                {
                  "instruction": "Vire à direita.",
                  "distanceMeters": 30
                },
                {
                  "instruction": "Vire à esquerda pela calçada.",
                  "distanceMeters": 10
                },
                {
                  "instruction": "Vire à direita para a faixa de pedestres.",
                  "distanceMeters": 26
                },
                {
                  "instruction": "Vire à esquerda pela calçada.",
                  "distanceMeters": 122
                },
                {
                  "instruction": "Vire à direita.",
                  "distanceMeters": 42
                },
                {
                  "instruction": "Vire à esquerda.",
                  "distanceMeters": 141
                },
                {
                  "instruction": "Vire à direita para Kuramaebashi-dori/315.",
                  "distanceMeters": 537
                },
                {
                  "instruction": "Vire à esquerda pela calçada.",
                  "distanceMeters": 10
                },
                {
                  "instruction": "Vire à direita para Kuramaebashi-dori/315, então continue em Kuramaebashi-dori.",
                  "distanceMeters": 640
                },
                {
                  "instruction": "Vire à direita pela calçada.",
                  "distanceMeters": 28
                },
                {
                  "instruction": "Vire à esquerda.",
                  "distanceMeters": 207
                },
                {
                  "instruction": "Vire à direita.",
                  "distanceMeters": 46
                },
                {
                  "instruction": "Vire à esquerda.",
                  "distanceMeters": 138
                },
                {
                  "instruction": "Vire à direita pela calçada.",
                  "distanceMeters": 9
                },
                {
                  "instruction": "Vire à esquerda pela calçada.",
                  "distanceMeters": 72
                },
                {
                  "instruction": "Vire à esquerda para continuar.",
                  "distanceMeters": 24
                },
                {
                  "instruction": "Faça uma curva fechada à direita.",
                  "distanceMeters": 37
                },
                {
                  "instruction": "Faça o retorno à esquerda e continue.",
                  "distanceMeters": 13
                },
                {
                  "instruction": "Use a escada.",
                  "distanceMeters": 16
                }
              ]
            }
          }
        },
        {
          "id": "8381f216-9780-486e-acaa-c8e34077c58c",
          "kind": "visit",
          "title": "Akihabara",
          "description": "Lojas de eletrônicos, colecionáveis e cultura pop em prédios de vários andares.",
          "location": "Chiyoda",
          "category": "Tecnologia e cultura pop",
          "timeSlot": "afternoon",
          "startTime": "13:45",
          "endTime": "16:15",
          "durationMinutes": 150,
          "estimatedCostPerPerson": {
            "amount": 3000,
            "currency": "JPY"
          },
          "coordinates": {
            "lat": 35.69882,
            "lng": 139.77429
          },
          "coordinatesPrecision": "exact",
          "image": {
            "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Sotokanda%2C_Akihabara_Electric_Town_at_night_20231114.png/960px-Sotokanda%2C_Akihabara_Electric_Town_at_night_20231114.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
            "credit": "Wikipedia · Akihabara",
            "sourceUrl": "https://en.wikipedia.org/wiki/Akihabara"
          },
          "localTip": "Para eletrônicos e cultura pop, Mandarake e Yodobashi Camera em Akihabara.",
          "sourceCitations": [],
          "transitToNext": {
            "distanceKm": 9.9,
            "durationMinutes": 36,
            "recommendedMode": "transit",
            "geometrySource": "street",
            "departsAt": "16:15",
            "publicTransit": {
              "lineName": "JR Chuo-Sobu",
              "lineCode": "JB",
              "lineColor": "#FFD400",
              "operator": "JR East",
              "vehicle": "train",
              "direction": "Mitaka",
              "headwayMinutes": 4,
              "boardingStop": {
                "name": "Akihabara",
                "coordinates": {
                  "lat": 35.698352,
                  "lng": 139.77303
                }
              },
              "alightingStop": {
                "name": "Shinjuku",
                "coordinates": {
                  "lat": 35.688939,
                  "lng": 139.700172
                }
              },
              "intermediateStops": [
                "Ochanomizu",
                "Suidobashi",
                "Iidabashi",
                "Ichigaya",
                "Yotsuya",
                "Shinanomachi",
                "Sendagaya",
                "Yoyogi"
              ],
              "stopCount": 9,
              "walkToStop": {
                "distanceMeters": 269,
                "durationMinutes": 3,
                "geometry": "ul{xEitbtYp@Jy@WEp@I?DIzAPGb@f@FM~C",
                "steps": [
                  {
                    "instruction": "Use a escada.",
                    "distanceMeters": 16
                  },
                  {
                    "instruction": "Continue.",
                    "distanceMeters": 13
                  },
                  {
                    "instruction": "Faça o retorno à direita e continue.",
                    "distanceMeters": 37
                  },
                  {
                    "instruction": "Vire à esquerda para continuar.",
                    "distanceMeters": 24
                  },
                  {
                    "instruction": "Vire à direita pela calçada.",
                    "distanceMeters": 54
                  },
                  {
                    "instruction": "Vire à direita pela calçada.",
                    "distanceMeters": 17
                  },
                  {
                    "instruction": "Vire à esquerda.",
                    "distanceMeters": 23
                  },
                  {
                    "instruction": "Vire à direita, então continue.",
                    "distanceMeters": 73
                  }
                ]
              },
              "waitMinutes": 2,
              "rideMinutes": 18,
              "rideGeometry": "ui{xEmlbtYqAl]QlBuApGoBrMg@nBqEdIc@|AWpBGjBPrL_CzS_Bdk@?zCf@pDrA`DnBzBjG|DfLfJjIfG|M`JjDxCtGjJhJvT`ArA~AxA|BdAlKzAdJnBnE|AxAlApAzBhHfRhEbMj@|CJhCQ`E}@lK_Gnz@EjDd@xRQjCg@`Cw@pBcAxAsApAyA|@_MhCoErAqFnCkGlA",
              "walkFromStop": {
                "distanceMeters": 1066,
                "durationMinutes": 13,
                "geometry": "_oyxEaetsYq@iGeAwGQcCDUHTXhDu@NTzAY@?\\SPiD~@D^SJ_EX[FBf@eBNId@JDSVDlCi@TEb@yAN",
                "steps": [
                  {
                    "instruction": "Caminhe para este em 20/Kōshū Kaidō, então continue em 20.",
                    "distanceMeters": 316
                  },
                  {
                    "instruction": "Mantenha-se à direita na bifurcação.",
                    "distanceMeters": 11
                  },
                  {
                    "instruction": "Faça uma curva fechada à direita.",
                    "distanceMeters": 91
                  },
                  {
                    "instruction": "Vire à direita pela calçada.",
                    "distanceMeters": 32
                  },
                  {
                    "instruction": "Vire à esquerda.",
                    "distanceMeters": 43
                  },
                  {
                    "instruction": "Vire à direita pela calçada.",
                    "distanceMeters": 14
                  },
                  {
                    "instruction": "Vire à esquerda para a faixa de pedestres.",
                    "distanceMeters": 127
                  },
                  {
                    "instruction": "Vire à esquerda para a faixa de pedestres.",
                    "distanceMeters": 15
                  },
                  {
                    "instruction": "Vire à direita pela calçada.",
                    "distanceMeters": 206
                  },
                  {
                    "instruction": "Mantenha-se à direita para pegar a estrada pedonal.",
                    "distanceMeters": 7
                  },
                  {
                    "instruction": "Mantenha-se à esquerda para pegar a estrada pedonal.",
                    "distanceMeters": 13
                  },
                  {
                    "instruction": "Vire à esquerda pela calçada.",
                    "distanceMeters": 7
                  },
                  {
                    "instruction": "Vire à direita pela calçada.",
                    "distanceMeters": 17
                  },
                  {
                    "instruction": "Continue.",
                    "distanceMeters": 59
                  },
                  {
                    "instruction": "Vire à direita pela calçada.",
                    "distanceMeters": 25
                  },
                  {
                    "instruction": "Vire à esquerda.",
                    "distanceMeters": 17
                  },
                  {
                    "instruction": "Vire à direita para Omoide-yokochō.",
                    "distanceMeters": 51
                  }
                ]
              },
              "durationMinutes": 36,
              "fareEstimate": {
                "amount": 190,
                "currency": "JPY"
              },
              "paymentTip": "Use o cartão Suica ou Pasmo, físico ou no celular: basta encostar na catraca na entrada e na saída."
            },
            "rideHailing": {
              "serviceName": "Uber Taxi",
              "estimatedPriceRange": {
                "min": 3400,
                "max": 4300,
                "currency": "JPY"
              },
              "durationMinutes": 24,
              "distanceKm": 7.6,
              "geometry": "ql{xEktbtYnCb@dBb@LNGnOlJnCMvHDdArFdSp@vGUvEe@rA}FtIQl@T|^PrG|Bz[bFzWxBxHrBjJjDzPdDrQCn@MRwDlChA`DxBnOTjFKtE_@tH]lBkC`Hs@tNBnIdF|[CpAg@pFDvA\\pCJpDwBx_@_Hj`@sAhKNhCI|BBlAnD[NcBaBP"
            }
          }
        }
      ],
      "evening": [
        {
          "id": "f1d4eefd-b0b8-4f0c-ab8b-b17f2755ac4e",
          "kind": "meal",
          "title": "Omoide Yokocho e Golden Gai",
          "description": "Becos de lanternas vermelhas com espetinhos de yakitori na brasa e bares minúsculos.",
          "location": "Shinjuku",
          "category": "Jantar e vida noturna",
          "timeSlot": "evening",
          "startTime": "18:30",
          "endTime": "21:00",
          "durationMinutes": 150,
          "estimatedCostPerPerson": {
            "amount": 4000,
            "currency": "JPY"
          },
          "coordinates": {
            "lat": 35.69307,
            "lng": 139.6995
          },
          "coordinatesPrecision": "exact",
          "meal": {
            "type": "dinner",
            "cuisine": "Yakitori",
            "mustTry": "Espetinhos de tsukune e negima",
            "priceRange": {
              "min": 2500,
              "max": 5000,
              "currency": "JPY"
            }
          },
          "localTip": "Muitos bares do Golden Gai cobram taxa de mesa de 500 a 800 ienes.",
          "sourceCitations": []
        }
      ],
      "dayCostEstimate": {
        "amount": 19140,
        "currency": "JPY"
      }
    }
  ],
  "weatherInfo": {
    "destination": "Tóquio, Japão",
    "season": "Primavera (Sakura)",
    "temperatureRange": "11°C – 21°C",
    "temperatureMinC": 11,
    "temperatureMaxC": 21,
    "condition": "Fresco",
    "advice": "Clima muito agradável com brisas suaves e pétalas de cerejeira.",
    "rainyProbability": "Moderada (chuvas rápidas de primavera)",
    "bestClothing": "Casaco médio, camadas leves e sapatos confortáveis para caminhar mais de 15.000 passos/dia."
  },
  "currencyConversion": {
    "baseCurrency": "BRL",
    "targetCurrency": "JPY",
    "exchangeRate": 26.5152,
    "convertedAmount": 159090.91,
    "formattedConversion": "6.000 BRL ≈ 159.090,91 JPY (1 BRL = 26.5152 JPY)",
    "practicalTip": "Japão ainda valoriza dinheiro em espécie para templos menores, máquinas de tickets e pequenos restaurantes. Cartões de crédito internacionais e IC cards digitais (Suica/Pasmo) são aceitos no comércio amplo."
  },
  "citations": [],
  "estimatedSpend": {
    "local": [
      {
        "amount": 19140,
        "currency": "JPY"
      }
    ],
    "inBudgetCurrency": {
      "amount": 722,
      "currency": "BRL"
    }
  },
  "summary": "1 dia em Tóquio: 2 visitas, 2 refeições e 2 trechos de transporte público.",
  "createdAt": "2026-11-16T15:45:38.180Z"
};
