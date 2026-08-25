const Desklet = imports.ui.desklet;
const St = imports.gi.St;
const Clutter = imports.gi.Clutter;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;

const WIDGET_WIDTH = 250;

// Scale a decimal fraction of the widget size
const S = n => n * WIDGET_WIDTH;

function path(basePath, filename) {
    return GLib.build_filenamev([
        basePath,
        filename
    ]);
}

function loadData(saveFile, letter) {
    try {
        const [success, contents] = GLib.file_get_contents(saveFile);

        if (success) {
            return Number(JSON.parse(contents.toString())[letter]);
        }
    } catch (e) {
        global.logError("Genshin Pull Counter: Could not load counter data: " + e);
    }

    return {};
}

function saveData(saveFile, data, letter) {
    try {
		const otherLetter = letter==="k"?"d":"k";
		const oldData = loadData(saveFile, otherLetter)
		const newData = {};
		newData[letter] = data;
		newData[otherLetter] = oldData;

        GLib.file_set_contents(
            saveFile,
            JSON.stringify(newData)
        );
    } catch (e) {
        global.logError("Genshin Pull Counter: Could not save counter data: " + e);
    }
}

class Counter {
    constructor(pngs, letter, saveFile) {
        this.value = loadData(saveFile, letter);
		this.letter = letter;
		this.saveFile = saveFile;

        const bg = path(pngs, `counter${letter}.png`);
        const plus = path(pngs, `plus${letter}.png`);
        const plusClicked = path(pngs, `plus${letter}c.png`);
        const minus = path(pngs, `minus${letter}.png`);
        const minusClicked = path(pngs, `minus${letter}c.png`);
        const reset = path(pngs, `reset${letter}.png`);
        const resetClicked = path(pngs, `reset${letter}c.png`);

        this.container = new St.Widget({
            width: WIDGET_WIDTH,
            height: WIDGET_WIDTH,
            layout_manager: new Clutter.BinLayout(),
        });

        this.counter = new St.Widget({
            width: WIDGET_WIDTH,
            height: WIDGET_WIDTH*1.4,
            layout_manager: new Clutter.BinLayout(),
            style: `
                background-image: url("${bg}");
                background-size: ${(letter === "d"? 1: 1.07)*WIDGET_WIDTH}px;
                background-position: ${letter === "d"? 0: -14}px ${letter === "d"? -6: 0}px;
            `,
        });

        this.numberBox = new St.Widget({
            x: S(0.325),
            y: S(0.750),
            width: S(0.3733),
            height: S(0.2500),
            layout_manager: new Clutter.BinLayout(),
            style: `
                background-color: burlywood;
                color: #000000;
            `
        });

        this.tens = new St.Label({
            text: '0',
            x: S(0.0167),
            y: S(-0.0167),
            width: S(0.1667),
            height: S(0.3333),
            style: `
                color: #000000;
                font-size: ${S(0.2000)}px;
                font-family: serif;
            `
        });

        this.ones = new St.Label({
            text: '0',
            x: S(0.2467),
            y: S(-0.0167),
            width: S(0.1667),
            height: S(0.3333),
            style: `
                color: black;
                font-size: ${S(0.2000)}px;
                font-family: serif;
            `
        });

        this.numberBox.add_child(this.tens);
        this.numberBox.add_child(this.ones);

        this.plus = new St.Button({
            label: '',
            x: S(0.03),
            y: S(0.772),
            width: S(0.22),
            height: S(0.22),
            style_class: `plus_button_${letter}`
        });

        this.minus = new St.Button({
            label: '',
            x: S(0.78),
            y: S(0.775),
            width: S(0.22),
            height: S(0.22),
            style_class: `minus_button_${letter}`
        });

        this.reset = new St.Button({
            label: '',
            x: S(0.4),
            y: S(.98),
            width: S(0.22),
            height: S(0.22),
            style_class: `reset_button_${letter}`
        });

        this.counter.add_child(this.reset);
        this.counter.add_child(this.plus);
        this.counter.add_child(this.minus);

        this.container.add_child(this.numberBox);
        this.container.add_child(this.counter);

        this.plus.connect(
            "clicked",
            this._increment.bind(this)
        );

        this.minus.connect(
            "clicked",
            this._decrement.bind(this)
        );

        this.reset.connect(
            "clicked",
            this._reset.bind(this)
        );

        this._updateDisplay();

        this.container.queue_relayout();
        this.container.queue_redraw();

        this.counter.queue_relayout();
        this.counter.queue_redraw();

        this.plus.queue_relayout();
        this.plus.queue_redraw();
    }

    _increment() {
        this.value++;

        if (this.value > 90) {
            this.value = 0;
        }

        this._updateDisplay();
    }

    _decrement() {
        this.value--;

        if (this.value < 0) {
            this.value = 90;
        }

        this._updateDisplay();
    }

    _reset() {
        this.value = 0;
        this._updateDisplay();
    }

    _updateDisplay() {
        const value = String(this.value).padStart(2, '0');
		saveData(this.saveFile, this.value, this.letter)

        this.tens.set_text(value.charAt(0));
        this.ones.set_text(value.charAt(1));
    }
}


class TwinLifeDesklet extends Desklet.Desklet {
    constructor(metadata, desklet_id) {
        super(metadata, desklet_id);

        global.log("Genshin Pull Counter: starting");

        const basePath = metadata.path;
        const pngs = path(basePath, "pngs");
		const saveFile = path(basePath, "values.json")

        this.container = new St.BoxLayout({
            width: WIDGET_WIDTH * 2,
            height: WIDGET_WIDTH * 1.5,
            vertical: false,
        });

        this.dilucCounter = new Counter(pngs, "d", saveFile);
        this.kokomiCounter = new Counter(pngs, "k", saveFile);

        this.container.add_child(
            this.dilucCounter.container
        );
        this.container.add_child(
            this.kokomiCounter.container
        );

        this.setContent(this.container);

        global.log("Genshin Pull Counter: loaded successfully");
    }
}


function main(metadata, desklet_id) {
    try {
        return new TwinLifeDesklet(
            metadata,
            desklet_id
        );
    } catch (e) {
        global.logError(
            "Genshin Pull Counter failed: " +
            e +
            "\n" +
            e.stack
        );

        throw e;
    }
}
