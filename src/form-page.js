(function () {
  const mobilePhoneQcbsPage = "https://preserve.nature.org/page/180037/data/1";
  const fieldData = {
    dataFieldName: "supporter.phoneNumber2",
    optInFieldName: "supporter.questions.2268563", // GDCP Dummy Mobile Phone Opt-In
    gdcpFieldName: "engrid.gdcp-mobile_phone", // Don't edit this field
    gdcpFieldHtmlLabel: `<span>By entering my mobile phone number and submitting this form, I agree to receive phone and text updates from The Nature Conservancy for the purposes of supporting and promoting its charitable initiatives at the mobile number I entered above. <em>Message & data rates may apply and message frequency varies. Text STOP to opt out or HELP for help.</em> <br> <a href="https://www.nature.org/en-us/about-us/who-we-are/accountability/mobile-terms-and-conditions/" target="_blank">Mobile Terms & Conditions</a> | <a href="https://www.nature.org/en-us/about-us/who-we-are/accountability/privacy-policy/" target="_blank">Privacy Statement</a>.</span>`,
    gdcpFieldHtmlLabelEs: `<span>Al ingresar mi número de teléfono móvil y enviar este formulario, acepto recibir llamadas o mensajes de texto de The Nature Conservancy con el fin de apoyar y promover sus iniciativas benéficas, al número que he proporcionado.<em>Pueden aplicarse tarifas de mensajes y datos, y la frecuencia de los mensajes puede variar. Envía STOP para cancelar o HELP para obtener ayuda.</em> <br> <a href="https://www.nature.org/en-us/about-us/who-we-are/accountability/mobile-terms-and-conditions/" target="_blank">Términos y Condiciones Móviles</a> | <a href="https://www.nature.org/en-us/about-us/who-we-are/accountability/privacy-policy/" target="_blank">Declaración de Privacidad</a>.</span>`,
  };

  /**
   * Create our dummy opt-in field for mobile phone
   * If the phone number is mandatory, checkbox is unchecked by default
   * If the phone number is optional, checkbox is checked & hidden
   */
  function createOptInField() {
    const formElement = document
      .querySelector(`[name="${fieldData.dataFieldName}"]`)
      ?.closest(".en__field");
    if (!formElement) {
      console.log("Data field not found, not adding gdcp field");
      return;
    }

    const fieldHtmlLabel = window.pageJson.locale.startsWith("es")
      ? fieldData.gdcpFieldHtmlLabelEs
      : fieldData.gdcpFieldHtmlLabel;

    const optInField = document.querySelector(
      `[name="${fieldData.optInFieldName}"]`
    );
    const optInLabel = document.querySelector(
      `[name="${fieldData.optInFieldName}"] + label`
    );

    if (!optInField || !optInLabel) {
      console.log("Opt-in field or label not found, not adding gdcp field");
      return;
    }

    optInLabel.innerHTML = fieldHtmlLabel;

    const phoneNumberIsMandatory =
      formElement.classList.contains("en__mandatory");

    // When the phone number is mandatory, checkbox should be unchecked by default
    // When it is optional, it should be checked & hidden
    // (but QCB is only made when phone number is enter + country US)
    if (phoneNumberIsMandatory) {
      optInField.checked = false;
    } else {
      // set "before" style of optinLabel to hidden
      optInLabel.classList.add("hidden-opt-in");
    }

    optInField.closest(".en__field").style.display = "block";
  }

  /**
   * Add styles to head of the document
   * @param styles
   */
  function addStylesToHead(styles) {
    const style = document.createElement("style");
    style.innerHTML = styles;
    document.head.appendChild(style);
  }

  /**
   * Initialize the script
   * @return {Promise<void>}
   */
  async function init() {
    addStylesToHead(`
       .en__field--2268563 {
         display: none;
       }
    `);
    const shouldAddField = await shouldAddMobilePhoneOptIn();
    if (!shouldAddField) {
      console.log("Not adding mobile phone gdcp field");
      return;
    }
    addStylesToHead(`
       .en__field--phoneNumber2 .field__help {
         display: none !important;
       }
      .hidden-opt-in:before {
        content: ""!important;
        display: none!important;
      }
    `);
    createOptInField();
    addSessionStorageEventListeners();
  }

  /**
   * Determine if we should add the mobile phone opt-in field (based on presence of other fields)
   * @return {Promise<*|boolean>}
   */
  async function shouldAddMobilePhoneOptIn() {
    const dataFieldPresent = document.querySelector(
      `[name="${fieldData.dataFieldName}"]`
    );
    const optInFieldsPresent = document.querySelector(
      `[name="${fieldData.optInFieldName}"]`
    );

    try {
      const mobilePhoneOptInFieldPresent = await isPresentOnEmbeddedForm(
        mobilePhoneQcbsPage,
        `#en__field_supporter_questions_848527, #en__field_supporter_questions_848528`
      );
      return (
        !!dataFieldPresent &&
        !!optInFieldsPresent &&
        mobilePhoneOptInFieldPresent
      );
    } catch (e) {
      console.error("Error checking if opted into mobile phone", e);
      return false;
    }
  }

  /**
   * Check if an element matching a given selector is present on an embedded page
   * @param pageUrl
   * @param selector
   * @return {Promise<boolean>}
   */
  async function isPresentOnEmbeddedForm(pageUrl, selector) {
    const iframe = createChainedIframeForm(pageUrl);

    await new Promise((resolve, reject) => {
      iframe.addEventListener("load", resolve);
      iframe.addEventListener("error", reject);
    });

    const iframeDocument =
      iframe.contentDocument || iframe.contentWindow?.document;
    let elementInIframe = iframeDocument?.querySelector(selector);

    return !!elementInIframe;
  }

  /**
   * Create an iframe form with chaining and optional autosubmit form
   * @param urlString
   * @param autoSubmit
   * @return {HTMLIFrameElement}
   */
  function createChainedIframeForm(urlString, autoSubmit = false) {
    const url = new URL(urlString);
    url.searchParams.append("chain", "");
    if (autoSubmit) {
      url.searchParams.append("autosubmit", "Y");
    }
    const iframe = document.createElement("iframe");
    iframe.src = url.toString();
    iframe.style.display = "none";
    document.body.appendChild(iframe);
    return iframe;
  }

  /**
   * Add event listeners to update session storage when relevant fields change
   */
  function addSessionStorageEventListeners() {
    const fields = [
      document.querySelector(`[name="${fieldData.optInFieldName}"]`),
      document.querySelector(`[name="supporter.phoneNumber2"]`),
      document.querySelector(`[name="supporter.country"]`),
    ]
      .filter(Boolean)
      .flat();

    // Do an initial call to handle the current state (if pre-filled)
    setMobilePhoneSessionItem();
    fields.forEach((field) => {
      field?.addEventListener("change", setMobilePhoneSessionItem.bind(this));
    });
  }

  /**
   * Set mobile phone session storage item based on form data
   */
  function setMobilePhoneSessionItem() {
    const checked = !!document.querySelector(
      `[name="${fieldData.optInFieldName}"]:checked`
    );
    const formData = new FormData(document.querySelector("form.en__component"));

    if (
      formData.get("supporter.phoneNumber2") !== "" &&
      formData.get("supporter.country") === "US"
    ) {
      sessionStorage.setItem(
        "gdcp-mobile-phone-create-qcb",
        JSON.stringify({
          state: checked ? "Y" : "N",
          page: window.location.pathname,
        })
      );
      console.log(
        `Mobile Phone channel will create QCB with status: ${
          checked ? "Y" : "N"
        }`
      );
    } else {
      sessionStorage.removeItem("gdcp-mobile-phone-create-qcb");
      console.log(
        `Mobile Phone channel missing required data, won't create a QCB`
      );
    }
  }

  init();
})();
