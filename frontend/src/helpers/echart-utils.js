import dayjs from 'helpers/dates';

/**
 * Mise en forme de l'infobulle des graphiques ECharts (option `tooltip.formatter`, déclenchement `axis`) : valeur de
 * l'axe (date « Mois JJ » si c'en est une), puis une ligne par série (pastille de couleur, nom, valeur). Le HTML est
 * composé tel quel : réservé à des noms de séries fixes (ex. relevés kilométriques d'un véhicule), jamais à une saisie.
 *
 * @param {Array<object>} params Points survolés, fournis par ECharts.
 * @returns {string} HTML de l'infobulle.
 */
export const tooltipFormatter = (params) => {
    let tooltipItem = ``;
    if (Array.isArray(params)) {
        params?.forEach((el) => {
            tooltipItem =
                tooltipItem +
                `<div class='ms-1'> 
      <h6 class="text-700">
      <div class="dot me-1 fs--2 d-inline-block" style="background-color:${
          el.borderColor ? el.borderColor : el.color
      }"></div>
      ${el.seriesName} : ${typeof el.value === 'object' ? el.value[1] : el.value}
      </h6>
      </div>`;
        });
    }
    return `<div>
            <p class='mb-2 text-600'>
              ${
                  dayjs(params[0].axisValue).isValid()
                      ? dayjs(params[0].axisValue).format('MMMM DD')
                      : params[0].axisValue
              }
            </p>
            ${tooltipItem}
          </div>`;
};
