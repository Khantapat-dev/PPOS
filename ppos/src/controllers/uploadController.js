import httpClient from "../components/axiosClient";

const uploadProductImage = async (file) => {
  const formData = new FormData();

  formData.append("image", file);

  try {
    const response = await httpClient.postForm(
      "/uploads/product-image",
      formData,
    );

    const image = response.data.data?.image;

    if (!image) {
      throw new Error("ไม่ได้รับ URL รูปภาพ");
    }

    return image;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
        error.message ||
        "ไม่สามารถอัปโหลดรูปภาพได้",
      { cause: error },
    );
  }
};

export { uploadProductImage };
