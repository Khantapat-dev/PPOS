import Swal from "sweetalert2";

const getOptions = () => {
  const activeDialog =
    document.activeElement?.closest("dialog[open]") ??
    Array.from(document.querySelectorAll("dialog[open]")).at(-1);

  return {
    target: activeDialog ?? document.body,

    topLayer:
      Boolean(activeDialog) &&
      typeof HTMLElement.prototype.showPopover === "function",

    heightAuto: false,
    scrollbarPadding: false,
    keydownListenerCapture: true,

    confirmButtonColor: "var(--color-primary, #ff6b6b)",
    cancelButtonColor: "#6b7280",

    allowOutsideClick: false,
  };
};

const showConfirm = async (message, title = "ยืนยันการดำเนินการ") => {
  const result = await Swal.fire({
    ...getOptions(),

    titleText: title,
    text: message,
    icon: "question",

    showCancelButton: true,

    confirmButtonText: "ยืนยัน",
    cancelButtonText: "ยกเลิก",

    reverseButtons: true,
    focusCancel: true,
  });

  return result.isConfirmed;
};

const showError = (message) =>
  Swal.fire({
    ...getOptions(),

    titleText: "เกิดข้อผิดพลาด",
    text: message,
    icon: "error",
    confirmButtonText: "ตกลง",
  });

const showWarning = (message) =>
  Swal.fire({
    ...getOptions(),

    titleText: "แจ้งเตือน",
    text: message,
    icon: "warning",
    confirmButtonText: "ตกลง",
  });

const showSuccess = (message) =>
  Swal.fire({
    ...getOptions(),

    titleText: "สำเร็จ",
    text: message,
    icon: "success",
    confirmButtonText: "ตกลง",
  });

const showToast = (message, icon = "success") =>
  Swal.fire({
    ...getOptions(),

    toast: true,
    position: "top-end",

    icon,
    titleText: message,

    showConfirmButton: false,

    timer: 2500,
    timerProgressBar: true,
  });

export { showConfirm, showError, showWarning, showSuccess, showToast };
