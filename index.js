const http = require("http");
const { read_file, write_file } = require("./fs/file-manager.js");
const bcrypt = require("bcryptjs");
const { v4 } = require("uuid");
const jwt = require("jsonwebtoken");

const sozlamalar = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

const app = http.createServer((req, res) => {
  // Register

  if (req.method === "POST" && req.url === "/register") {
    req.on("data", async (bolak) => {
      const RegisterMalumoti = JSON.parse(bolak);
      const { shaxsIsmi, elektron_Manzil, kalit } = RegisterMalumoti;

      if (!shaxsIsmi || !elektron_Manzil || !kalit) {
        res.writeHead(400, sozlamalar);
        return res.end(
          JSON.stringify({
            message: "shaxsIsmi, elektron_Manzil, kalit talab qilinadi",
          })
        );
      }

      const Shaxs = read_file("dorilar.json");
      const topilgan_Shaxs = Shaxs.find(
        (qism) => qism.elektron_Manzil === elektron_Manzil
      );

      if (topilgan_Shaxs) {
        res.writeHead(400, sozlamalar);
        return res.end(
          JSON.stringify({
            message: "Shaxs avvaldan bor",
          })
        );
      }

      const hash = await bcrypt.hash(kalit, 12);

      Shaxs.push({
        id: v4(),
        shaxsIsmi,
        elektron_Manzil,
        kalit: hash,
        animal: {}
      });

      write_file("dorilar.json", Shaxs);
      res.writeHead(201, sozlamalar);
      return res.end(
        JSON.stringify({
          message: "Ro'yxatga olindi",
        })
      );
    });
  }

  // login

  if (req.method === "POST" && req.url === "/login") {
    req.on("data", async (bolak) => {
      const LOgin_malumoti = JSON.parse(bolak);
      const { elektron_Manzil, kalit } = LOgin_malumoti;

      if (!elektron_Manzil || !kalit) {
        res.writeHead(400, sozlamalar);
        return res.end(
          JSON.stringify({
            message: "elektron_Manzil, kalit talab qilinadi",
          })
        );
      }

      const Shaxs = read_file("hamma.json");
      const topilgan_Shaxs = Shaxs.find(
        (inson) => inson.elektron_Manzil === elektron_Manzil
      );

      if (!topilgan_Shaxs) {
        res.writeHead(401, sozlamalar);
        return res.end(
          JSON.stringify({
            message: "Foydalanuvchi topilmadi",
          })
        );
      }

      const decode = await bcrypt.compare(kalit, topilgan_Shaxs.kalit);

      if (decode) {
        const payload = {
          id: topilgan_Shaxs.id,
          shaxsIsmi: topilgan_Shaxs.shaxsIsmi,
        };
        const access_token = jwt.sign(payload, "Salom", { expiresIn: "15m" });

        res.writeHead(200, sozlamalar);
        return res.end(
          JSON.stringify({
            message: "Success",
            access_token,
          })
        );
      } else {
        res.writeHead(401, sozlamalar);
        return res.end(
          JSON.stringify({
            message: "Kalit topilmadi",
          })
        );
      }
    });
  }

  // login_add

  if (req.method === "POST" && req.url === "/login_add") {
    req.on("data", async (bolak) => {
      const LOgin_malumoti = JSON.parse(bolak);
  
    console.log(LOgin_malumoti);
    
      const { elektron_Manzil, kalit, animal } = LOgin_malumoti;

      if (!elektron_Manzil || !kalit) {
        res.writeHead(400, sozlamalar);
        return res.end(
          JSON.stringify({
            message: "elektron_Manzil, kalit talab qilinadi",
          })
        );
      }

      const Shaxs = read_file("hamma.json");
      const topilgan_Shaxs = Shaxs.find(
        (inson) => inson.elektron_Manzil === elektron_Manzil
      );

      if (!topilgan_Shaxs) {
        res.writeHead(401, sozlamalar);
        return res.end(
          JSON.stringify({
            message: "Foydalanuvchi topilmadi",
          })
        );
      }

      const decode = await bcrypt.compare(kalit, topilgan_Shaxs.kalit);

      if (!decode) {
        res.writeHead(401, sozlamalar);
        return res.end(
          JSON.stringify({
            message: "Kalit topilmadi",
          })
        );
      }

      if (animal && typeof animal === "object") {
        if (!topilgan_Shaxs) {
          topilgan_Shaxs.animal = {};
        }

        for (const nom in animal) {
          topilgan_Shaxs.animal[nom] = animal[nom];
        }

        write_file("hamma.json", Shaxs);
      }

      const payload = {
        id: topilgan_Shaxs.id,
        shaxsIsmi: topilgan_Shaxs.shaxsIsmi,
      };
      const access_token = jwt.sign(payload, "Salom", { expiresIn: "15m" });

      res.writeHead(200, sozlamalar);
      return res.end(
        JSON.stringify({
          message: "Success",
          access_token,
        })
      );
    });
  }

    // login_put

if (req.method === "PUT" && req.url === "/login_put") {
  req.on("data", async (bolak) => {
    const malumot = JSON.parse(bolak);
    const { elektron_Manzil, kalit, hayvonNOMI, hayvonHAQIDAmalumot } = malumot;

    if (!elektron_Manzil || !kalit || !hayvonNOMI || !hayvonHAQIDAmalumot) {
      res.writeHead(400, sozlamalar);
      return res.end(
        JSON.stringify({
          message:
            "elektron_Manzil, kalit, hayvonNOMI va hayvonHAQIDAmalumot talab qilinadi",
        })
      );
    }

    const shaxslar = read_file("hamma.json");
    const topilgan_Shaxs = shaxslar.find(
      (inson) => inson.elektron_Manzil === elektron_Manzil
    );

    if (!topilgan_Shaxs) {
      res.writeHead(404, sozlamalar);
      return res.end(JSON.stringify({ message: "Foydalanuvchi topilmadi" }));
    }

    const decode = await bcrypt.compare(kalit, topilgan_Shaxs.kalit);

    if (!decode) {
      res.writeHead(401, sozlamalar);
      return res.end(JSON.stringify({ message: "Kalit notogri" }));
    }

    if (!topilgan_Shaxs.animal) topilgan_Shaxs.animal = {};

    topilgan_Shaxs.animal[hayvonNOMI] = hayvonHAQIDAmalumot;

    write_file("hamma.json", shaxslar);

    res.writeHead(200, sozlamalar);
    return res.end(
      JSON.stringify({
        message: "Hayvon yangilandi",
        animal: topilgan_Shaxs.animal,
      })
    );
  });
}


});

app.listen(3001, () => {
  console.log("Server ishlayapti");
});
