# Мышцы и фасции верхней конечности

Интерактивная лекция по нормальной анатомии. Включает 41 карточку мышц и 18 карточек фасций и связанных структур. Поддерживает вращение, увеличение, управление фазой сокращения и послойный просмотр.

## Запуск

В каталоге с index.html запустите локальный сервер с Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

В Windows можно использовать `py -m http.server 8000 --bind 127.0.0.1`. Откройте [лекцию](http://127.0.0.1:8000/) в браузере. Для загрузки anatomy.bin нужен HTTP-сервер. Сборка и установка пакетов не требуются.

## Состав

- index.html содержит разметку и стили.
- data.js содержит карточки и описание геометрии, anatomy.bin — сетки моделей.
- app.js управляет интерфейсом и отображением, pose.js — движениями, fallback.js используется при отсутствии WebGL 2.
- three.js распространяется на условиях [MIT](three-license.txt).

## Источники и ограничения

[BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html), © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Геометрия преобразована, окрашена и адаптирована для анимации. Короткая ладонная мышца и большинство фасций представлены учебными реконструкциями. Движения показаны приближённо.

Анатомические ориентиры уточнены по [таблицам UAMS](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-upper-limb/).
