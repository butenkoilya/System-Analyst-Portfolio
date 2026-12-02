/**
 * Мок-сервер «Учёт посетителей — основные методы».
 * Отвечает примерами из коллекции Postman и сам выбирает пример по запросу:
 *   1. заголовок x-mock-response-name (имя примера или код) — выбирается явно;
 *   2. номер в адресе не тот, что в примерах (например /requests/999) — 404;
 *   3. тело или параметры запроса совпадают с запросом из примера ошибки — этот пример;
 *   4. вход: логин или пароль не petrov / ******** — 401;
 *   5. заявка: дата встречи раньше «сегодня» (в моке сегодня 30.10.2026) — 400;
 *   6. version не совпадает с текущей версией заявки — 409 VERSION_CONFLICT;
 *   иначе — первый (успешный) пример.
 * Состояние мок не хранит: повторная отметка входа снова вернёт 200.
 */

const http = require("http");
const PORT = process.env.PORT || 4500;
const JSON_HEADER = { "Content-Type": "application/json; charset=utf-8" };
const TODAY = "2026-10-30";
const LOGIN = { login: "petrov", password: "********" };

const ROUTES = [
  {
    "name": "Вход в систему",
    "method": "POST",
    "path": "/api/v1/auth/login",
    "sampleId": null,
    "examples": [
      {
        "name": "200 — успешный вход",
        "code": 200,
        "body": {
          "user": {
            "id": 42,
            "last_name": "Петров",
            "first_name": "Пётр",
            "middle_name": "Петрович",
            "role": "employee",
            "department": {
              "id": 3,
              "name": "Отдел закупок"
            }
          }
        },
        "reqBody": {
          "login": "petrov",
          "password": "********"
        },
        "reqQuery": {}
      },
      {
        "name": "401 — неверный логин или пароль",
        "code": 401,
        "body": {
          "code": "INVALID_CREDENTIALS",
          "message": "Неверный логин или пароль"
        },
        "reqBody": {
          "login": "petrov",
          "password": "wrong"
        },
        "reqQuery": {}
      }
    ]
  },
  {
    "name": "Создать заявку",
    "method": "POST",
    "path": "/api/v1/requests",
    "sampleId": null,
    "examples": [
      {
        "name": "201 — заявка создана",
        "code": 201,
        "body": {
          "id": 118,
          "status": "pending",
          "department": {
            "id": 3,
            "name": "Отдел закупок"
          },
          "initiator": {
            "id": 42,
            "last_name": "Петров",
            "first_name": "Пётр",
            "middle_name": "Петрович"
          },
          "organization": "ООО «Домстрой»",
          "meeting_at": "2026-10-30T14:00:00+03:00",
          "purpose": "Согласование договора поставки",
          "head_comment": null,
          "version": 1,
          "visitors": [
            {
              "id": 501,
              "last_name": "Иванов",
              "first_name": "Иван",
              "middle_name": "Иванович",
              "entry_at": null,
              "exit_at": null
            },
            {
              "id": 502,
              "last_name": "Сидоров",
              "first_name": "Алексей",
              "middle_name": null,
              "entry_at": null,
              "exit_at": null
            }
          ]
        },
        "reqBody": {
          "organization": "ООО «Домстрой»",
          "meeting_at": "2026-10-30T14:00:00+03:00",
          "purpose": "Согласование договора поставки",
          "visitors": [
            {
              "last_name": "Иванов",
              "first_name": "Иван",
              "middle_name": "Иванович"
            },
            {
              "last_name": "Сидоров",
              "first_name": "Алексей"
            }
          ]
        },
        "reqQuery": {}
      },
      {
        "name": "400 — дата встречи в прошлом",
        "code": 400,
        "body": {
          "code": "VALIDATION_ERROR",
          "message": "Дата встречи не может быть в прошлом"
        },
        "reqBody": {
          "organization": "ООО «Домстрой»",
          "meeting_at": "2026-01-10T14:00:00+03:00",
          "purpose": "Согласование договора поставки",
          "visitors": [
            {
              "last_name": "Иванов",
              "first_name": "Иван",
              "middle_name": "Иванович"
            },
            {
              "last_name": "Сидоров",
              "first_name": "Алексей"
            }
          ]
        },
        "reqQuery": {}
      }
    ]
  },
  {
    "name": "Карточка заявки",
    "method": "GET",
    "path": "/api/v1/requests/{id}",
    "sampleId": "118",
    "examples": [
      {
        "name": "200 — карточка заявки",
        "code": 200,
        "body": {
          "id": 118,
          "status": "pending",
          "department": {
            "id": 3,
            "name": "Отдел закупок"
          },
          "initiator": {
            "id": 42,
            "last_name": "Петров",
            "first_name": "Пётр",
            "middle_name": "Петрович"
          },
          "organization": "ООО «Домстрой»",
          "meeting_at": "2026-10-30T14:00:00+03:00",
          "purpose": "Согласование договора поставки",
          "head_comment": null,
          "version": 1,
          "visitors": [
            {
              "id": 501,
              "last_name": "Иванов",
              "first_name": "Иван",
              "middle_name": "Иванович",
              "entry_at": null,
              "exit_at": null
            },
            {
              "id": 502,
              "last_name": "Сидоров",
              "first_name": "Алексей",
              "middle_name": null,
              "entry_at": null,
              "exit_at": null
            }
          ]
        },
        "reqBody": null,
        "reqQuery": {}
      },
      {
        "name": "404 — заявка не найдена",
        "code": 404,
        "body": {
          "code": "NOT_FOUND",
          "message": "Заявка не найдена"
        },
        "reqBody": null,
        "reqQuery": {}
      }
    ]
  },
  {
    "name": "Список заявок",
    "method": "GET",
    "path": "/api/v1/requests",
    "sampleId": null,
    "examples": [
      {
        "name": "200 — заявки на согласовании за октябрь",
        "code": 200,
        "body": {
          "items": [
            {
              "id": 118,
              "status": "pending",
              "organization": "ООО «Домстрой»",
              "meeting_at": "2026-10-30T14:00:00+03:00",
              "initiator": {
                "id": 42,
                "last_name": "Петров",
                "first_name": "Пётр",
                "middle_name": "Петрович"
              },
              "visitors_count": 2
            }
          ],
          "page": 1,
          "size": 20,
          "total": 1
        },
        "reqBody": null,
        "reqQuery": {
          "status": "pending",
          "date_from": "2026-10-01",
          "date_to": "2026-10-31",
          "page": "1"
        }
      }
    ]
  },
  {
    "name": "Изменить заявку",
    "method": "PUT",
    "path": "/api/v1/requests/{id}",
    "sampleId": "118",
    "examples": [
      {
        "name": "200 — заявка изменена",
        "code": 200,
        "body": {
          "id": 118,
          "status": "pending",
          "department": {
            "id": 3,
            "name": "Отдел закупок"
          },
          "initiator": {
            "id": 42,
            "last_name": "Петров",
            "first_name": "Пётр",
            "middle_name": "Петрович"
          },
          "organization": "ООО «Домстрой»",
          "meeting_at": "2026-10-30T14:00:00+03:00",
          "purpose": "Подписание договора поставки",
          "head_comment": null,
          "version": 2,
          "visitors": [
            {
              "id": 501,
              "last_name": "Иванов",
              "first_name": "Иван",
              "middle_name": "Иванович",
              "entry_at": null,
              "exit_at": null
            },
            {
              "id": 502,
              "last_name": "Сидоров",
              "first_name": "Алексей",
              "middle_name": null,
              "entry_at": null,
              "exit_at": null
            },
            {
              "id": 503,
              "last_name": "Кузнецова",
              "first_name": "Мария",
              "middle_name": "Сергеевна",
              "entry_at": null,
              "exit_at": null
            }
          ]
        },
        "reqBody": {
          "organization": "ООО «Домстрой»",
          "meeting_at": "2026-10-30T14:00:00+03:00",
          "purpose": "Подписание договора поставки",
          "visitors": [
            {
              "id": 501,
              "last_name": "Иванов",
              "first_name": "Иван",
              "middle_name": "Иванович"
            },
            {
              "id": 502,
              "last_name": "Сидоров",
              "first_name": "Алексей"
            },
            {
              "last_name": "Кузнецова",
              "first_name": "Мария",
              "middle_name": "Сергеевна"
            }
          ],
          "version": 1
        },
        "reqQuery": {}
      },
      {
        "name": "409 — заявку уже изменили",
        "code": 409,
        "body": {
          "code": "VERSION_CONFLICT",
          "message": "Заявка уже изменена, обновите страницу"
        },
        "reqBody": {
          "organization": "ООО «Домстрой»",
          "meeting_at": "2026-10-30T14:00:00+03:00",
          "purpose": "Подписание договора поставки",
          "visitors": [
            {
              "id": 501,
              "last_name": "Иванов",
              "first_name": "Иван",
              "middle_name": "Иванович"
            },
            {
              "id": 502,
              "last_name": "Сидоров",
              "first_name": "Алексей"
            },
            {
              "last_name": "Кузнецова",
              "first_name": "Мария",
              "middle_name": "Сергеевна"
            }
          ],
          "version": 1
        },
        "reqQuery": {}
      }
    ]
  },
  {
    "name": "Согласовать",
    "method": "PATCH",
    "path": "/api/v1/requests/{id}/approve",
    "sampleId": "118",
    "examples": [
      {
        "name": "200 — согласована",
        "code": 200,
        "body": {
          "id": 118,
          "status": "approved",
          "head_comment": null,
          "version": 3
        },
        "reqBody": {
          "version": 2
        },
        "reqQuery": {}
      },
      {
        "name": "409 — неподходящий статус",
        "code": 409,
        "body": {
          "code": "STATUS_CONFLICT",
          "message": "Заявку в статусе «Согласована» нельзя согласовать повторно"
        },
        "reqBody": {
          "version": 2
        },
        "reqQuery": {}
      },
      {
        "name": "409 — заявку уже изменили",
        "code": 409,
        "body": {
          "code": "VERSION_CONFLICT",
          "message": "Заявка уже изменена, обновите страницу"
        },
        "reqBody": {
          "version": 2
        },
        "reqQuery": {}
      }
    ]
  },
  {
    "name": "Отменить",
    "method": "PATCH",
    "path": "/api/v1/requests/{id}/cancel",
    "sampleId": "118",
    "examples": [
      {
        "name": "200 — отменена",
        "code": 200,
        "body": {
          "id": 118,
          "status": "cancelled",
          "version": 4
        },
        "reqBody": {
          "version": 3
        },
        "reqQuery": {}
      },
      {
        "name": "409 — посетители уже прошли",
        "code": 409,
        "body": {
          "code": "VISITORS_ENTERED",
          "message": "По заявке уже отмечен вход посетителя"
        },
        "reqBody": {
          "version": 3
        },
        "reqQuery": {}
      }
    ]
  },
  {
    "name": "Поиск посетителя",
    "method": "GET",
    "path": "/api/v1/visitors/search",
    "sampleId": null,
    "examples": [
      {
        "name": "200 — посетитель найден",
        "code": 200,
        "body": {
          "items": [
            {
              "id": 501,
              "last_name": "Иванов",
              "first_name": "Иван",
              "middle_name": "Иванович",
              "entry_at": null,
              "exit_at": null,
              "request": {
                "id": 118,
                "status": "approved",
                "organization": "ООО «Домстрой»",
                "department": {
                  "id": 3,
                  "name": "Отдел закупок"
                },
                "purpose": "Подписание договора поставки",
                "meeting_at": "2026-10-30T14:00:00+03:00"
              }
            }
          ],
          "page": 1,
          "size": 20,
          "total": 1
        },
        "reqBody": null,
        "reqQuery": {
          "q": "Иван"
        }
      },
      {
        "name": "400 — нет критериев поиска",
        "code": 400,
        "body": {
          "code": "VALIDATION_ERROR",
          "message": "Укажите ФИО, организацию или отдел"
        },
        "reqBody": null,
        "reqQuery": {}
      }
    ]
  },
  {
    "name": "Отметить вход",
    "method": "PATCH",
    "path": "/api/v1/visitors/{id}/entry",
    "sampleId": "501",
    "examples": [
      {
        "name": "200 — вход отмечен",
        "code": 200,
        "body": {
          "id": 501,
          "entry_at": "2026-10-30T13:56:12+03:00",
          "exit_at": null
        },
        "reqBody": null,
        "reqQuery": {}
      },
      {
        "name": "409 — вход уже отмечен",
        "code": 409,
        "body": {
          "code": "ALREADY_ENTERED",
          "message": "Вход посетителя уже отмечен в 13:56"
        },
        "reqBody": null,
        "reqQuery": {}
      },
      {
        "name": "409 — встреча не сегодня",
        "code": 409,
        "body": {
          "code": "WRONG_DATE",
          "message": "Отметка входа возможна только в день встречи"
        },
        "reqBody": null,
        "reqQuery": {}
      }
    ]
  },
  {
    "name": "Отметить выход",
    "method": "PATCH",
    "path": "/api/v1/visitors/{id}/exit",
    "sampleId": "501",
    "examples": [
      {
        "name": "200 — выход отмечен",
        "code": 200,
        "body": {
          "id": 501,
          "entry_at": "2026-10-30T13:56:12+03:00",
          "exit_at": "2026-10-30T15:40:03+03:00"
        },
        "reqBody": null,
        "reqQuery": {}
      },
      {
        "name": "409 — вход не отмечен",
        "code": 409,
        "body": {
          "code": "NOT_ENTERED",
          "message": "Нельзя отметить выход без отметки входа"
        },
        "reqBody": null,
        "reqQuery": {}
      }
    ]
  }
];

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const byCode = (r, code, text) => r.examples.find(e => e.code === code && (!text || JSON.stringify(e.body).includes(text)));

function findRoute(method, url) {
  for (const r of ROUTES) {
    if (r.method !== method) continue;
    const re = new RegExp("^" + r.path.replace(/\{id\}/g, "(\\d+)") + "$");
    const m = url.match(re);
    if (m) return { route: r, id: m[1] || null };
  }
  return null;
}

function choose(r, id, body, query, header) {
  const ex = r.examples, ok = ex[0];
  if (header) {                                                     // 1
    const h = ex.find(e => e.name === header) || ex.find(e => String(e.code) === header);
    if (h) return h;
  }
  if (r.sampleId && id !== r.sampleId && byCode(r, 404)) return byCode(r, 404);   // 2
  const exact = ex.slice(1).find(e =>                               // 3
    (e.reqBody !== null && same(e.reqBody, body) && !same(e.reqBody, ok.reqBody)) ||
    (!same(e.reqQuery, ok.reqQuery) && same(e.reqQuery, query)));
  if (exact) return exact;
  if (r.path.endsWith("/auth/login") && body &&                     // 4
      (body.login !== LOGIN.login || body.password !== LOGIN.password)) return byCode(r, 401) || ok;
  if (body && body.meeting_at && body.meeting_at.slice(0, 10) < TODAY && byCode(r, 400)) return byCode(r, 400); // 5
  if (body && ok.reqBody && "version" in ok.reqBody && body.version !== ok.reqBody.version
      && byCode(r, 409, "VERSION_CONFLICT")) return byCode(r, 409, "VERSION_CONFLICT");   // 6
  return ok;
}

const server = http.createServer((req, res) => {
  // Адреса для Postman (без них он отвечает «Endpoint not defined»):
  // @endpoint POST /api/v1/auth/login
  // @endpoint POST /api/v1/requests
  // @endpoint GET /api/v1/requests/118
  // @endpoint GET /api/v1/requests
  // @endpoint PUT /api/v1/requests/118
  // @endpoint PATCH /api/v1/requests/118/approve
  // @endpoint PATCH /api/v1/requests/118/cancel
  // @endpoint GET /api/v1/visitors/search
  // @endpoint PATCH /api/v1/visitors/501/entry
  // @endpoint PATCH /api/v1/visitors/501/exit

  let raw = "";
  req.on("data", ch => raw += ch);
  req.on("end", () => {
    const [path, qs] = req.url.split("?");
    const url = decodeURIComponent(path).replace(/\/$/, "");
    const query = Object.fromEntries(new URLSearchParams(qs || ""));
    const found = findRoute(req.method, url);
    if (!found) {
      res.writeHead(404, JSON_HEADER);
      return res.end(JSON.stringify({ code: "NOT_FOUND", message: "Метод не описан в API" }));
    }
    let body = null;
    if (raw.trim()) {
      try { body = JSON.parse(raw); }
      catch (e) {
        res.writeHead(400, JSON_HEADER);
        return res.end(JSON.stringify({ code: "INVALID_JSON", message: "Тело запроса — не JSON" }));
      }
    }
    // заголовок с кириллицей приходит как байты UTF-8 — перекодируем
    const header = Buffer.from(req.headers["x-mock-response-name"] || "", "latin1").toString("utf8").trim();
    const ex = choose(found.route, found.id, body, query, header);
    res.writeHead(ex.code, JSON_HEADER);
    res.end(ex.body === null ? "" : JSON.stringify(ex.body, null, 2));
  });
});

server.listen(PORT, () => console.log("Мок запущен на порту " + PORT));
