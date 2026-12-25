// إعدادات الدوام والاستراحة ومدة الفترة
const settings = {
    start: "08:00",
    end: "15:00",
    breakstart: "11:00",
    breakend: "12:00",
    minutes: 20
};

// بيانات المساقات
const courses = [
    { id: 1, code: "MIS 231", name: "  تصميم وادارة مواقع الويب 1", text: "د. أحمد علي ،د. سارة محمود" },
    { id: 2, code: "MIS 232", name: "نظم ادارة قواعد البيانات ", text: "د.محمد حسن ، د.ليلى خالد " },
    { id: 3, code: "MIS 331", name: "تحليل وتصميم النظم", text: "د. عمر يوسف ، د. هبة سامي" }

];

// بيانات المحاضرين، وكل محاضر مرتبط بمساق
const lecturers = [
    { id: 1, courseid: 1, name: "د. أحمد علي", text: "عدد أيام المناقشة 2" },
    { id: 2, courseid: 1, name: "د. سارة محمود", text: "عدد أيام المناقشة 2" },
    { id: 3, courseid: 2, name: "د. محمد حسن", text: "عدد ايام المناقشة 2" },
    { id: 4, courseid: 2, name: "د. ليلى خالد", text: "   عدد أيام المناقشة 2" },
    { id: 5, courseid: 3, name: "د. عمر يوسف", text: " عدد أيام المناقشة 2" },
    { id: 6, courseid: 3, name: "د. هبة سامي", text: "    عدد أيام المناقشة 2" }
];

// أيام المناقشة المتاحة لكل محاضر
const days = [
    { id: 1, lecturerid: 1, date: "2027-01-10", weekday: "الأحد" },
    { id: 2, lecturerid: 1, date: "2027-01-11", weekday: "الاثنين" },
    { id: 3, lecturerid: 2, date: "2027-01-10", weekday: "الأحد" },
    { id: 4, lecturerid: 2, date: "2027-01-12", weekday: "الثلاثاء" },
    { id: 5, lecturerid: 3, date: "2027-01-11", weekday: "الاثنين" },
    { id: 6, lecturerid: 3, date: "2027-01-13", weekday: "الأربعاء" },
    { id: 7, lecturerid: 4, date: "2027-01-12", weekday: "الثلاثاء" },
    { id: 8, lecturerid: 4, date: "2027-01-14", weekday: "الخميس" },
    { id: 9, lecturerid: 5, date: "2027-01-10", weekday: "الأحد" },
    { id: 10, lecturerid: 5, date: "2027-01-13", weekday: "الأربعاء" },
    { id: 11, lecturerid: 6, date: "2027-01-11", weekday: "الاثنين" },
    { id: 12, lecturerid: 6, date: "2027-01-14", weekday: "الخميس" }
];

// اختيارات الطالب الحالية
let selectedcourse = null;
let selectedlecturer = null;
let selectedday = null
let selectedslot = null;

// عناصر الصفحة
const message = document.getElementById("message");
const coursesbox = document.getElementById("courses");
const lecturersbox = document.getElementById("lecturers");
const daysbox = document.getElementById("days");
const morningslots = document.getElementById("morning-slots");
const afternoonslots = document.getElementById("afternoon-slots");
const form = document.getElementById("student-form");
const choosemsg = document.getElementById("choose-msg");

// قراءة الحجوزات المحفوظة من المتصفح
function getbookings() {
    const data = localStorage.getItem("bookings");
    if (data) {
        return JSON.parse(data);
    }

    // حجوزات تجريبية تظهر أول مرة فقط
    const firstbookings = [
        { lecturerid: 1, date: "2027-01-10", slot: "08:00 – 08:20" },
        { lecturerid: 1, date: "2027-01-10", slot: "09:00 – 09:20" },
        { lecturerid: 1, date: "2027-01-10", slot: "13:00 – 13:20" }
    ];
    localStorage.setItem("bookings", JSON.stringify(firstbookings));
    return firstbookings;
}

// حفظ الحجوزات في المتصفح
function savebookings(bookings) {
    localStorage.setItem("bookings", JSON.stringify(bookings));
}

// إظهار رسالة نجاح أو خطأ أعلى الصفحة
function showmessage(text, type) {
    message.textContent = text;
    message.className = "message " + type;
    message.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// إخفاء رسالة النجاح أو الخطأ
function hidemessage() {
    message.hidden = true;
    message.textContent = "";
}

// الانتقال إلى مرحلة معينة
function showpage(pagenumber) {
    document.querySelectorAll(".panel").forEach(function (panel) {
        panel.hidden = Number(panel.dataset.page) !== pagenumber;
    });

    document.querySelectorAll(".step").forEach(function (step) {
        const stepnumber = Number(step.dataset.step);
        step.classList.toggle("active", stepnumber === pagenumber);
        step.classList.toggle("done", stepnumber < pagenumber);
    });
}

// تحويل الوقت من نص إلى دقائق
function tominutes(time) {
    const parts = time.split(":");
    return Number(parts[0]) * 60 + Number(parts[1]);
}

// تحويل الدقائق إلى وقت
function totime(minutes) {
    const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
    const mins = String(minutes % 60).padStart(2, "0");
    return hours + ":" + mins;
}

// توليد الفترات الزمنية مع استبعاد الاستراحة
function makeslots() {
    const slots = [];
    let current = tominutes(settings.start);
    const end = tominutes(settings.end);
    const breakstart = tominutes(settings.breakstart);
    const breakend = tominutes(settings.breakend);

    while (current + settings.minutes <= end) {
        const next = current + settings.minutes;

        // تخطي أي فترة داخل الاستراحة
        if (next <= breakstart || current >= breakend) {
            slots.push({
                start: totime(current),
                end: totime(next),
                text: totime(current) + " – " + totime(next),
                morning: next <= breakstart
            });
        }

        current = next;
        if (current === breakstart) {
            current = breakend;
        }
    }

    return slots;
}

// التأكد هل الفترة محجوزة عند نفس المحاضر وفي نفس اليوم
function isbooked(slottext) {
    const bookings = getbookings();
    return bookings.some(function (booking) {
        return booking.lecturerid === selectedlecturer.id &&
            booking.date === selectedday.date &&
            booking.slot === slottext;
    });
}

// عدد الفترات المتاحة في يوم معين
function availablecount(lecturerid, date) {
    const bookings = getbookings();
    return makeslots().filter(function (slot) {
        return !bookings.some(function (booking) {
            return booking.lecturerid === lecturerid &&
                booking.date === date &&
                booking.slot === slot.text;
        });
    }).length;
}

// عرض بطاقات المساقات
function showcourses() {
    coursesbox.innerHTML = "";

    courses.forEach(function (course) {
        const card = document.createElement("article");
        card.className = "card";
        card.innerHTML =
            '<span class="code">' + course.code + "</span>" +
            "<h3>" + course.name + "</h3>" +
            "<p>" + course.text + "</p>" +
            '<button class="select-btn" type="button">اختيار المساق</button>';

        card.querySelector("button").addEventListener("click", function () {
            selectedcourse = course;
            selectedlecturer = null;
            selectedday = null;
            selectedslot = null;
            hidemessage();
            showlecturers();
            showpage(2);
        });

        coursesbox.appendChild(card);
    });
}

// عرض محاضري المساق المختار فقط
function showlecturers() {
    document.getElementById("course-note").textContent =
        "المساق المختار: " + selectedcourse.code + " – " + selectedcourse.name;

    lecturersbox.innerHTML = "";

    lecturers
        .filter(function (lecturer) {
            return lecturer.courseid === selectedcourse.id;
        })
        .forEach(function (lecturer) {
            const card = document.createElement("article");
            card.className = "card";
            card.innerHTML =
                '<span class="card-badge">محاضر</span>' +
                "<h3>" + lecturer.name + "</h3>" +
                "<p>" + lecturer.text + "</p>" +
                '<button class="select-btn" type="button">اختيار المحاضر</button>';

            card.querySelector("button").addEventListener("click", function () {
                selectedlecturer = lecturer;
                selectedday = null;
                selectedslot = null;
                hidemessage();
                showdays();
                showpage(3);
            });

            lecturersbox.appendChild(card);
        });
}

// عرض أيام المحاضر المختار فقط
function showdays() {
    document.getElementById("lecturer-note").textContent =
        "المحاضر المختار: " + selectedlecturer.name;

    daysbox.innerHTML = "";

    days
        .filter(function (day) {
            return day.lecturerid === selectedlecturer.id;
        })
        .forEach(function (day) {
            const count = availablecount(selectedlecturer.id, day.date);
            const card = document.createElement("article");
            card.className = "card day-card";
            card.innerHTML =
                '<time datetime="' + day.date + '">' + day.date + "</time>" +
                '<span class="weekday">' + day.weekday + "</span>" +
                "<p>" + count + " فترة متاحة</p>" +
                '<button class="select-btn" type="button">اختيار اليوم</button>';

            card.querySelector("button").addEventListener("click", function () {
                selectedday = day;
                selectedslot = null;
                hidemessage();
                showslots();
                showpage(4);
            });

            daysbox.appendChild(card);
        });
}

// عرض الفترات المتاحة والمحجوزة
function showslots() {
    document.getElementById("day-note").textContent =
        selectedlecturer.name + " | " + selectedday.weekday + " " + selectedday.date;

    morningslots.innerHTML = "";
    afternoonslots.innerHTML = "";
    form.hidden = true;
    choosemsg.hidden = false;

    makeslots().forEach(function (slot) {
        const booked = isbooked(slot.text);
        const button = document.createElement("button");
        button.type = "button";
        button.className = booked ? "slot booked" : "slot";
        button.disabled = booked;
        button.innerHTML =
            '<span class="slot-time">' + slot.text + "</span>" +
            '<span class="slot-state">' + (booked ? "محجوز" : "متاح") + "</span>";

        button.addEventListener("click", function () {
            selectedslot = slot;
            document.querySelectorAll(".slot").forEach(function (item) {
                item.classList.remove("selected");
            });
            button.classList.add("selected");
            document.getElementById("chosen-slot").textContent = slot.text;
            choosemsg.hidden = true;
            form.hidden = false;
            hidemessage();
        });

        if (slot.morning) {
            morningslots.appendChild(button);
        } else {
            afternoonslots.appendChild(button);
        }
    });
}

// إظهار خطأ تحت حقل معين
function showerror(inputid, errorid, text) {
    const input = document.getElementById(inputid);
    document.getElementById(errorid).textContent = text;
    input.classList.toggle("invalid", text !== "");
    return text === "";
}

// التحقق من بيانات الطالب قبل الحجز
function checkform() {
    const name = document.getElementById("full-name").value.trim().replace(/\s+/g, " ");
    const studentid = document.getElementById("student-id").value.trim();
    const email = document.getElementById("email").value.trim();
    const title = document.getElementById("project-title").value.trim();

    let ok = true;

    // الاسم: من 3 إلى 100 حرف، عربي أو إنجليزي ومسافات فقط
    if (!/^[A-Za-zء-ي ]{3,100}$/.test(name)) {
        ok = showerror("full-name", "name-error", "الاسم الكامل مطلوب، حروف ومسافات فقط من 3 إلى 100 حرف") && ok;
    } else {
        showerror("full-name", "name-error", "");
    }

    // الرقم الجامعي: 10 أرقام بالضبط
    if (!/^[0-9]{10}$/.test(studentid)) {
        ok = showerror("student-id", "id-error", "الرقم الجامعي يجب أن يتكون من 10 أرقام") && ok;
    } else {
        showerror("student-id", "id-error", "");
    }

    // البريد الإلكتروني: صيغة صحيحة وبحد أقصى 100 حرف
    if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        ok = showerror("email", "email-error", "أدخل بريدًا إلكترونيًا صحيحًا") && ok;
    } else {
        showerror("email", "email-error", "");
    }

    // عنوان المشروع: من 5 إلى 100 حرف
    if (title.length < 5 || title.length > 100) {
        ok = showerror("project-title", "title-error", "عنوان المشروع يجب أن يكون من 5 إلى 100 حرف") && ok;
    } else {
        showerror("project-title", "title-error", "");
    }

    return ok;
}

// تأكيد الحجز وحفظه
form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!selectedslot) {
        showmessage("اختر فترة متاحة أولًا", "error");
        return;
    }

    if (!checkform()) {
        showmessage("تأكد من البيانات المدخلة", "error");
        return;
    }

    // منع حجز نفس الفترة مرة ثانية
    if (isbooked(selectedslot.text)) {
        showmessage("هذه الفترة محجوزة، اختر فترة أخرى", "error");
        showslots();
        return;
    }

    const bookings = getbookings();
    bookings.push({
        course: selectedcourse.name,
        lecturerid: selectedlecturer.id,
        lecturer: selectedlecturer.name,
        date: selectedday.date,
        weekday: selectedday.weekday,
        slot: selectedslot.text,
        name: document.getElementById("full-name").value.trim(),
        studentid: document.getElementById("student-id").value.trim(),
        email: document.getElementById("email").value.trim(),
        title: document.getElementById("project-title").value.trim()
    });
    savebookings(bookings);

    const bookedslot = selectedslot.text;
    selectedslot = null;
    form.reset();
    showslots();
    showmessage("تم تأكيد الحجز بنجاح، موعدك " + bookedslot + " يوم " + selectedday.date, "success");
});

// أزرار العودة للمرحلة السابقة
document.querySelectorAll("[data-back]").forEach(function (button) {
    button.addEventListener("click", function () {
        hidemessage();
        showpage(Number(button.dataset.back));
    });
});

//قد بداية تشغيل الصفحة
showcourses();
showpage(1);
