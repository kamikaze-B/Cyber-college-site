# Заявки: настройка Supabase и email

## В проекте

- Контакты указаны в RU/EN на главной странице.
- Миграция `supabase/migrations/202612100001_applications.sql` создаёт `applications`, таблицу ролей и ограничитель запросов. Публичный клиент не может читать заявки или менять их; это разрешено только пользователю с ролью `admin`.
- Функция `submit-application` валидирует поля, проверяет origin и honeypot, ограничивает отправки до пяти за десять минут на IP, сохраняет заявку со статусом `new` и отправляет email-копию через Resend.
- Если Supabase не настроен или функция недоступна, форма не сохраняет персональные данные в браузере и показывает ошибку сервиса.
- `admin-applications.html` на локальном сервере показывает локальные демо-заявки. В развернутом приложении страница показывает только Supabase-заявки после проверки роли администратора.

## Настройка локально и развёртывание

1. Установите и войдите в Supabase CLI, свяжите проект и проверьте `supabase-config.js`. В браузерный конфиг допустимо помещать только URL проекта и публичный anon/publishable key; service-role/secret key там быть не должно.
2. Примените миграцию командой `supabase db push` или выполните SQL из `supabase/migrations/202612100001_applications.sql` в Dashboard → SQL Editor.
3. Скопируйте `supabase/functions/.env.example` в `supabase/functions/.env`. Файл `.env` исключён из Git. Укажите `SITE_ORIGIN` как точный адрес сайта, `CONTACT_EMAIL` как `info@college.edu.kg` (или адрес получателя, который должен получать заявки), `CONTACT_FROM` как отправителя с подтверждённого домена Resend, а также `RESEND_API_KEY` и длинный случайный `RATE_LIMIT_SALT`.
4. Для локального Edge Function задайте секреты локального Supabase из этого файла. Для production отправьте их через `supabase secrets set --env-file supabase/functions/.env`; затем выполните `supabase functions deploy submit-application`. Если CLI недоступен, используйте Dashboard-инструкцию ниже.
5. Создайте учётную запись администратора через одобренный процесс колледжа. Найдите её UUID в Supabase Auth и назначьте роль SQL-запросом в Supabase SQL Editor:

   ```sql
   insert into public.user_roles (user_id, role)
   values ('UUID-ПОЛЬЗОВАТЕЛЯ', 'admin')
   on conflict (user_id) do update set role = excluded.role;
   ```

6. Откройте `profile.html` под этой учётной записью: появится ссылка «Manage inquiries». Доступ к заявкам дополнительно защищён `has_email_mfa_access()` в интеграционной security-миграции; администратор сможет просматривать заявки и менять их статус только после email MFA.

В Supabase Edge Function secrets должны быть заданы `SITE_ORIGIN` или `ALLOWED_ORIGINS`, `CONTACT_EMAIL`, `CONTACT_FROM`, `RESEND_API_KEY` и `RATE_LIMIT_SALT`. Для текущего Live Server добавьте `http://127.0.0.1:5500` в `ALLOWED_ORIGINS`; для production добавьте только точный HTTPS-origin. Значение `CONTACT_FROM` должно быть подтверждённым отправителем в Resend; одна настройка адреса-получателя не включает доставку писем.

### Деплой через Supabase Dashboard

1. Откройте **Edge Functions → Deploy a new function → Via Editor**.
2. Создайте функцию с точным именем `submit-application`.
3. Вставьте код из `supabase/functions/submit-application/index.ts` и нажмите **Deploy function**.
4. В конфигурации функции сохраните `verify_jwt = false`: форма публичная, а защита обеспечивается точным allowlist origin, honeypot, серверной валидацией и rate limit. Не добавляйте публичные политики чтения `applications`.
5. В **Edge Functions → Secrets** задайте `SITE_ORIGIN` или `ALLOWED_ORIGINS`, `CONTACT_EMAIL`, `CONTACT_FROM`, `RESEND_API_KEY` и `RATE_LIMIT_SALT`.
6. Проверьте preflight `OPTIONS` с `Origin: http://127.0.0.1:5500`: ожидается HTTP 204 и `Access-Control-Allow-Origin` только для разрешённого origin.
7. Проверьте POST с невалидными полями: ожидается HTTP 400. Валидная заявка должна вернуть `{ ok: true, id: ... }` и только после этого UI покажет WhatsApp-кнопку.

На момент проверки этого репозитория удалённый endpoint `submit-application` возвращал HTTP 404, поэтому после Dashboard-деплоя требуется повторить реальный тест сохранения.

## Проверка

1. Проверьте клиентскую валидацию имени, телефона, цели и согласия; при ошибке запрос к Edge Function не должен отправляться.
2. После настройки Supabase отправьте синтетическую тестовую заявку. Она должна появиться в `public.applications` со статусом `new`; email доставки проверяется отдельно по Resend и почтовому ящику `CONTACT_EMAIL`.
3. Войдите как admin и проверьте список и смену статуса в кабинете. Повторите запрос как student/teacher и анонимный пользователь к REST API: чтение/изменение заявок должны отклоняться политиками RLS.
4. Отправьте невалидный телефон, пустую цель и форму без согласия. Каждая попытка должна быть отклонена до сохранения. Быстрые повторные запросы с одного IP должны получить ограничение частоты.

Реальная отправка в этот репозиторий не будет считаться настроенной, пока владелец проекта не применит миграцию, развернёт функцию и задаст secrets в собственном Supabase/Resend. WhatsApp открывается только после подтверждённого ответа `{ ok: true }`; отправку сообщения пользователь подтверждает самостоятельно.

## Supabase Auth и защита аккаунтов

В supabase-config.js записаны только публичные значения: URL проекта, publishable key и Turnstile Site Key. Site Key является клиентским идентификатором; Supabase Secret/Service Role key и Cloudflare Turnstile Secret Key в браузерный код не добавлять. Доступа к Supabase Dashboard в этой сессии нет, поэтому серверные параметры ниже нужно проверить и включить владельцу проекта.

1. В Supabase Dashboard откройте Authentication → Settings → Password и установите минимальную длину пароля 12 символов. Клиентская форма дополнительно проверяет длину при обновлении пароля, но серверная настройка обязательна для всех Auth API-вызовов.
2. В Authentication → Sign In / Providers → Email включите подтверждение email. Для созданных администратором аккаунтов используйте приглашение/подтверждение через Supabase Auth; неподтверждённые пользователи не допускаются в кабинет.
3. В Authentication → Bot and Abuse Protection включите CAPTCHA, выберите Cloudflare Turnstile и добавьте Turnstile Secret Key. Site Key уже подключён на страницах входа и восстановления пароля, а одноразовый captchaToken передаётся в Supabase Auth. Без сохранённого Secret Key в Dashboard серверная проверка CAPTCHA не включится.
4. В Authentication → URL Configuration → Redirect URLs добавьте точные адреса production-сайта и локальной проверки, включая /update-password.html. В Cloudflare Turnstile разрешите те же hostname (локально — localhost при разработке).
5. Вход использует существующий server-controlled email OTP/MFA flow через `email-mfa-start` и `email-mfa-verify`; не заменяйте его на нативный TOTP-flow без отдельной миграции и проверки совместимости.
6. Проверьте роли и RLS: миграции включают RLS на applications, user_roles и таблице ограничения заявок. Пользователь читает только собственную роль; заявки может читать и менять только admin после email MFA. Не добавляйте клиентские политики, которые разрешают публичное чтение заявок или назначение собственной роли.
7. Сохраняется текущий Supabase sign-up flow с password validation и Turnstile; если политика проекта требует только административной выдачи аккаунтов, отключайте self-signup отдельно в Supabase Dashboard после согласования процесса приглашений.

В интеграционной ветке сохранена текущая публичная регистрация с CAPTCHA, password validation и email confirmation, чтобы не ломать существующую auth-интеграцию. Для входа и восстановления пароля требуется Turnstile.

Сессии профиля позволяют завершить только текущую сессию, завершить остальные сессии или выйти на всех устройствах. Supabase Auth не предоставляет этой странице список устройств/сессий.
