(function () {
  /* The form page with the mobile phone QCBs */
  const mobilePhoneQcbsPage = "https://preserve.nature.org/page/180037/data/1";
  /* Check if submission failed */
  const submissionFailed = !!document.querySelector(
    ".en__errorList .en__error"
  );

  /**
   * Handle creating QCB for Mobile Phone opt-in if conditions are met
   */
  function handleMobilePhoneQcb() {
    const sessionData = JSON.parse(
      sessionStorage.getItem("gdcp-mobile-phone-create-qcb") || "{}"
    );

    if (!sessionData || !sessionData.page || !sessionData.state) {
      return;
    }

    const shouldCreateQcb =
      sessionData.page &&
      sessionData.page !== window.location.pathname &&
      !submissionFailed;

    if (!shouldCreateQcb) {
      return;
    }

    let url = new URL(mobilePhoneQcbsPage);
    if (sessionData.state === "N") {
      // Don't create Negative QCBs
      return;
      // url.searchParams.append("supporter.questions.848527", "N");
      // url.searchParams.append("supporter.questions.848528", "N");
    }

    // Set timeout because EN does not work properly if multiple forms are submitted in quick succession
    setTimeout(() => {
      const iframe = createChainedIframeForm(url.toString(), true);
      sessionStorage.removeItem("gdcp-mobile-phone-create-qcb");
      console.log(
        `Creating QCB for Mobile Phone using form: ${iframe.getAttribute(
          "src"
        )}`
      );
    }, 1500);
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

  handleMobilePhoneQcb();
})();
