import API from "../../api/axios";

const sendContactMessage = async (contactData) => {
  const response = await API.post("/contact", contactData);

  return response.data;
};

const contactService = {
  sendContactMessage,
};

export default contactService;
