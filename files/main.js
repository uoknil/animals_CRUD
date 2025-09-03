/* A builder class to simplify the task of creating HTML elements */
class ElementCreator {
    constructor(tag) {
        this.element = document.createElement(tag);
    }

    id(id) {
        this.element.id = id;
        return this;
    }

    class(clazz) {
    this.element.className = clazz;
    return this;
}

    text(content) {
    this.element.textContent = content;
    return this;
}


    with(name, value) {
        this.element.setAttribute(name, value)
        return this;
    }

    listener(name, listener) {
        this.element.addEventListener(name, listener)
        return this;
    }

    append(child) {
        child.appendTo(this.element);
        return this;
    }

    prependTo(parent) {
        parent.prepend(this.element);
        return this.element;
    }

    appendTo(parent) {
        parent.append(this.element);
        return this.element;
    }

    insertBefore(parent, sibling) {
        parent.insertBefore(this.element, sibling);
        return this.element;
    }

    replace(parent, sibling) {
        parent.replaceChild(this.element, sibling);
        return this.element;
    }
}

/* A class representing a resource. This class is used per default when receiving the
   available resources from the server (see end of this file).
   You can (and probably should) rename this class to match with whatever name you
   used for your resource on the server-side.
 */
class Resource {

    /* If you want to know more about this form of getters, read this:
     * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get */
    get idforDOM() {
        return `resource-${this.id}`;
    }

}

function add(resource, sibling) {

    const creator = new ElementCreator("article")
        .id(resource.idforDOM);

    /* Task 2: Instead of the name property of the example resource, add the properties of
       your resource to the DOM. If you do not have the name property in your resource,
       start by removing the h2 element that currently represents the name. For the 
       properties of your object you can use whatever html element you feel represents
       your data best, e.g., h2, paragraphs, spans, ... 
       Also, you don't have to use the ElementCreator if you don't want to and add the
       elements manually. */

    creator
        .append(new ElementCreator("h2").text(resource.name))
        .append(new ElementCreator("p").text(`Age: ${resource.age ?? '-'}`))
        .append(new ElementCreator("p").text(`Pet: ${resource.isPet ? '✅' : '❌'}`))
        .append(new ElementCreator("p").text(
      `    Birth: ${resource.birthDate ? new Date(resource.birthDate).toLocaleDateString('de-AT') : '-'}`
    ));

    creator
  .append(
    new ElementCreator("button")
      .with("type", "button")
      .text("Edit")
      .listener("click", () => {
        edit(resource);
      })
  )
  .append(
    new ElementCreator("button")
      .with("type", "button")
      .text("Remove")
      .listener("click", async () => {
        try {
          const res = await fetch(`/api/resources/${resource.id}`, { method: "DELETE" });
          if (!res.ok) throw new Error(`DELETE failed: ${res.status}`);
          remove(resource);
        } catch (err) {
          console.error(err);
          alert("Remove failed.");
        }
      })
  );



    const parent = document.querySelector('main');

    if (sibling) {
        creator.replace(parent, sibling);
    } else {
        creator.insertBefore(parent, document.querySelector('#bottom'));
    }
        
}

function edit(resource) {
  // Inputs vorbereiten (wir behalten Referenzen auf die echten DOM-Inputs)
  const nameInput = new ElementCreator("input")
    .id("animal-name").with("type", "text").with("value", resource.name ?? "");

  const ageInput = new ElementCreator("input")
    .id("animal-age").with("type", "number").with("value", String(resource.age ?? 0));

  const isPetInput = new ElementCreator("input")
    .id("animal-isPet").with("type", "checkbox");
  isPetInput.element.checked = !!resource.isPet; // Checkbox-Zustand setzen

  const birthInput = new ElementCreator("input")
    .id("animal-birthDate").with("type", "date");
  if (resource.birthDate) {
    birthInput.element.value = new Date(resource.birthDate).toISOString().slice(0, 10); // YYYY-MM-DD
  }

  // Formular bauen
  const formCreator = new ElementCreator("form")
    .id(resource.idforDOM)
    .append(new ElementCreator("h3").text("Edit " + resource.name))

    .append(new ElementCreator("label").text("Name").with("for", "animal-name"))
    .append(nameInput)

    .append(new ElementCreator("label").text("Age").with("for", "animal-age"))
    .append(ageInput)

    .append(new ElementCreator("label").text("Is Pet").with("for", "animal-isPet"))
    .append(isPetInput)

    .append(new ElementCreator("label").text("Birth Date").with("for", "animal-birthDate"))
    .append(birthInput)

    .append(
  new ElementCreator("button")
    .with("type","button")   // <-- hier dazu
    .text("Save")
    .listener("click", async (event) => {
      event.preventDefault(); // verhindert Seiten-Reload

          // 1) Werte einsammeln
          const body = {
            name: nameInput.element.value,
            age: Number(ageInput.element.value),
            isPet: !!isPetInput.element.checked,
            birthDate: birthInput.element.value || null, // "" → null
          };

          // 2) PUT an die API
          try {
            const res = await fetch(`/api/resources/${resource.id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            });
            if (!res.ok) throw new Error(`PUT failed: ${res.status}`);

            // 3) Antwort in eine Resource-Instanz „zurückgießen“ (für den Getter idforDOM)
            const updated = Object.assign(new Resource(), await res.json());

            // 4) Formular durch frisch gerendertes Item ersetzen
            add(updated, document.getElementById(resource.idforDOM));
          } catch (e) {
            console.error(e);
            alert("Saving failed.");
          }
        })
    );

  // Artikel → Formular ersetzen
  const main = document.querySelector("main");
const anchor = document.getElementById(resource.idforDOM);
if (!anchor) {
  alert("Element not found in DOM.");
  return;
}
formCreator.replace(main, anchor);
}

function remove(resource) {
    document.getElementById(resource.idforDOM).remove();
}

/* Task 5 - Create a new resource is very similar to updating a resource. First, you add
   an empty form to the DOM with the exact same fields you used to edit a resource.
   Instead of PUTing the resource to the server, you POST it and add the resource that
   the server returns to the DOM (Remember, the resource returned by the server is the
    one that contains an id).
 */
function create() {
  // Doppelt öffnen verhindern
  if (document.getElementById("create-form")) return;

  const nameInput  = new ElementCreator("input").id("animal-name").with("type", "text");
  const ageInput   = new ElementCreator("input").id("animal-age").with("type", "number").with("value", "0");
  const isPetInput = new ElementCreator("input").id("animal-isPet").with("type", "checkbox");
  const birthInput = new ElementCreator("input").id("animal-birthDate").with("type", "date");

  const form = new ElementCreator("form")
    .id("create-form")
    .append(new ElementCreator("h3").text("Create Animal"))

    .append(new ElementCreator("label").text("Name").with("for", "animal-name"))
    .append(nameInput)

    .append(new ElementCreator("label").text("Age").with("for", "animal-age"))
    .append(ageInput)

    .append(new ElementCreator("label").text("Is Pet").with("for", "animal-isPet"))
    .append(isPetInput)

    .append(new ElementCreator("label").text("Birth Date").with("for", "animal-birthDate"))
    .append(birthInput)

    .append(
      new ElementCreator("button")
        .with("type", "button")
        .text("Create")
        .listener("click", async (e) => {
          e.preventDefault();

          const body = {
            name: nameInput.element.value,
            age: Number(ageInput.element.value),
            isPet: !!isPetInput.element.checked,
            birthDate: birthInput.element.value || null, // "" → null
          };

          try {
            const res = await fetch("/api/resources", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            });
            if (!res.ok) throw new Error("POST failed: " + res.status);

            const created = Object.assign(new Resource(), await res.json());

            // Formular schließen & neues Item einfügen
            document.getElementById("create-form")?.remove();
            add(created);
          } catch (err) {
            console.error(err);
            alert("Create failed.");
          }
        })
    );

  // Formular oben im <main> platzieren
  form.prependTo(document.querySelector("main"));
}
document.getElementById('create')?.addEventListener('click', create);

document.addEventListener("DOMContentLoaded", function () {
  fetch("/api/resources")
    .then(response => response.json())
    .then(resources => {
      for (const resource of resources) {
        add(Object.assign(new Resource(), resource));
      }
    });
});


